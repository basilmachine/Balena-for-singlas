'use strict';
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const modules = require('../ModuleConfiguration/moduleConfiguration');
const rx = require("rxjs");

module.exports = class SerialPortHandler {
    constructor(name, baudRate, section) {
        this.name = name;
        this.portPath = `/dev/tty${name}`;
        this.baudRate = baudRate;
        this.port = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 3;
        this.reconnectDelay = 5000;
        this.isConnected = false;
        this.subject = new rx.Subject();
        this.resources = modules[name];
        this.connect(section);
    }

    sleep(ms) {
        return new Promise((resolve) => {
            setTimeout(resolve, ms);
        });
    }

    connect(section) {
        this.port = new SerialPort({
            path: this.portPath,
            baudRate: this.baudRate,
            autoOpen: false,
            highWaterMark: 1024*1024,
            dataBits: 8,
            stopBits: 1,
            parity: 'none',
            rtscts: false
        });

        // Set up parser
        const parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

        // Event handlers
        this.port.on('open', async () => {
            console.log(`${section} ${this.name}  -> Serial port ${this.portPath} opened`);

            try {
                this.port.flush();
                this.port.drain();
                console.log(`${section} ${this.name}  -> Port initialized and flushed`);
                this.isConnected = true;
                this.reconnectAttempts = 0;
            } catch (err) {
                console.error(`${section} ${this.name}  -> Initialization error: ${err.message}`);
                this.handleDisconnect(section);
            }
        });

        this.port.on('error', (err) => {
            console.error(`${section} ${this.name}  -> Error: ${err.message}`);
            this.isConnected = false;
            // this.handleDisconnect();
        });

        this.port.on('close', () => {
            console.log(`${section} ${this.name}  -> Port closed`);
            this.isConnected = false;
            // this.handleDisconnect();
        });

        parser.on('data', (data) => {
            console.log(`${section} ${this.name}  -> Received: ${data}`);
            // if (data.indexOf(`{${this.name},`) !== -1) {
            this.subject.next(data.toString());
            // }
        });

        // Attempt to open the port
        this.port.open((err) => {
            if (err) {
                console.error(`${section} ${this.name}  -> Error opening port: ${err.message}`);
                this.isConnected = false;
                // this.handleDisconnect();
            }
        });
    }

    handleDisconnect(section) {
        if (this.isConnected) {
            this.isConnected = false;
            this.port.removeAllListeners();
            this.port.close();
            this.reconnect(section);
        } else if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.port.close();
            this.reconnect(section);
        } else {
            console.error(`${section} ${this.name}  -> Max reconnect attempts reached. Giving up.`);
        }
    }

    reconnect(section) {
        this.reconnectAttempts++;
        console.log(`${section} ${this.name}  -> Attempting reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

        if (this.reconnectAttempts <= this.maxReconnectAttempts) {
            // setTimeout(() => {
            this.connect(section);
            // }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
        }
    }

    writeData(section, data) {
        return new Promise(async (resolve, reject) => {
            for (let i = 0; i <= 3; i++) {
                if (this.port && this.isConnected) {
                    this.port.write(data + '\n', (err) => {
                        if (err) {
                            console.log(`${section} ${this.name}  -> Write error: ${err.message}`);
                        } else {
                            console.log(`${section} ${this.name}  -> Sent: ${data}`);
                        }
                    });
                    resolve(1);
                    break;
                } else {
                    if (i === 3) {
                        console.log(`${section} ${this.name}  -> Cannot write - port not connected`);
                        reject(-1);
                    }
                    this.handleDisconnect(section);
                    let start = Date.now();
                    while (true) {
                        if (this.isConnected && Date.now() - start < 5000) {
                            break;
                        }
                        await this.sleep(1);
                    }
                }
            }
        });
    }

    waitForMessage(section, message, timeoutMilliseconds) {
        return rx.firstValueFrom(
            rx.merge(
                this.subject.pipe(
                    rx.filter((t) => {
                        if (t.indexOf(message) !== -1) {
                            return t;
                        }
                    })
                ),
                timeoutMilliseconds === undefined
                    ? rx.NEVER
                    : rx.timer(timeoutMilliseconds).pipe(
                        rx.map(() => {
                            console.log(`${section} ${this.name}  -> ${message} Port Promise Timeout`);
                            return "Promise Error";
                        })
                    )
            )
        );
    }

    async services(section, fCmd) {
        let cmd_resources = this.resources[fCmd.command];
        console.log(`${section} ${this.name}  -> ${fCmd.command} Command Start`);
        let wres;
        for (let i = 1; i <= 4; i++) {
            let promise = this.waitForMessage(section, cmd_resources.sw_promise, cmd_resources.wait_time);

            try {
                let res = await this.writeData(section, JSON.stringify(fCmd));
                if (res === 1) {
                    console.log(`${section} ${this.name}  -> ${fCmd.command} Serial Write Command Done`);
                }
            } catch (e) {
                console.log(`${section} ${this.name}  -> ${fCmd.command} Serial Write Command Error`);
                console.log(`${section} ${this.name}  -> ${fCmd.command} Serial Write Error: ${e.message}`);
                return { response_name: "Serial Write Error Occured", response_reason: wres };
            }

            console.log(`${section} ${this.name}  -> ${fCmd.command} Wait For Promise`);
            wres = await promise;
            console.log(`${section} ${this.name}  -> ${fCmd.command} Promise Value is ${wres}`);
            console.log(`${section} ${this.name}  -> ${fCmd.command} Promise waiting Done`);

            if (wres === "Promise Error") {
                if (cmd_resources.promise_retry === false) {
                    console.log(`${section} ${this.name}  -> ${fCmd.command} Serial Receving Error Occured`);
                    return { response_name: "Critical Error Occured", response_reason: "Promise Error" };
                } else if (i === 1) {
                    console.log(`${section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    this.isConnected = false;
                    continue;
                }
                else if (i === 2) {
                    console.log(`${section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    this.isConnected = false;
                    continue;
                }
                else if (i === 3) {
                    console.log(`${section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    this.isConnected = false;
                    continue;
                }
                else if (i === 4) {
                    console.log(`${section} ${this.name}  -> ${fCmd.command} Serial Receving Error Occured`);
                    return { response_name: "Promise Error Occured", response_reason: "Promise Error" };
                }
            } else if (cmd_resources.service_retry === true) {
                if (cmd_resources.critical_retry === true) {
                    let crictical_response = Object.keys(cmd_resources.critical_retry_command);
                    let idx = crictical_response.findIndex(res => {
                        if (wres.indexOf(res) !== -1) {
                            return true;
                        }
                    });
                    if (idx !== -1) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Critical Error Occured Exiting`);
                        return { response_name: "Critical Error Occured", response_reason: crictical_response[idx] };
                    }
                }

                let responses = cmd_resources.responses;
                let index = responses.findIndex(res => {
                    if (wres.indexOf(res) !== -1) {
                        return true;
                    }
                });
                if (index === 0) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                    return { response_name: "Command Completed", response_reason: wres };
                } else if (index !== -1) {
                    if (i === 4) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Exiting`);
                        return { response_name: "Command Incomplete", response_reason: wres };
                    }
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Retrying`);
                    continue;
                } else {
                    if (i === 4) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured, Exiting`);
                        return { response_name: "Unknown Error Occured", response_reason: wres };
                    }
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Retrying`);
                    continue;
                }
            } else if (cmd_resources.service_retry === false) {
                console.log(`${section} ${this.name}  -> ${fCmd.command} Command Completed`);
                return { response_name: "Command Completed", response_reason: wres };
            }
        }

        return { response_name: "Unknown Error Occured", response_reason: wres };
    }

    async combine_commands(section, cmd) {
        let local_resources = this.resources[cmd.command];
        if (local_resources.critical_retry === true) {
            console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Start`);
            let res = await this.services(section, cmd);
            console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Response ${res.response_name} ${res.response_reason}`);
            if (res.response_name === "Critical Error Occured") {
                console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retrying with ${local_resources.critical_retry_command[res.response_reason]}`);
                for (let i = 0; i < local_resources.critical_retry_command[res.response_reason].length; i++) {
                    let res2 = await this.services(section, local_resources.critical_retry_command[res.response_reason][i]);
                    console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retry Response ${JSON.stringify(res2)} ${res2.response_reason}`);
                    if (res2.response_name !== "Command Completed") {
                        return "Error";
                    }
                }
                return "Done";
            } else if (res.response_name === "Critical Unknown Error Occured") {
                return "Error";
            } else if (res.response_name === "Command Incomplete") {
                return "Error";
            } else if (res.response_name === "Unknown Error Occured") {
                return "Error";
            }else if (res.response_name === "Promise Error Occured") {
                return "Error";
            } else if (res.response_name === "Command Completed") {
                return "Done";
            } else if (res.response_name === "Serial Write Error Occured") {
                return "Done";
            } else {
                return "Error";
            }
        } else if (local_resources.critical_retry === false) {
            console.log(`${section} ${this.name}  -> ${cmd.command} Service Task Command Start`);
            let res = await this.services(section, cmd);
            console.log(`${section} ${this.name}  -> ${cmd.command} Service Task Command Response ${JSON.stringify(res)}`);
            if (res.response_name !== "Command Completed") {
                return "Error";
            } else {
                return "Done";
            }
        }
    }

    async combine_commands2(section, cmd) {
        let local_resources = this.resources[cmd.command];
        if (local_resources.critical_retry === true) {
            console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Response ${res.response_name} ${res.response_reason}`);
            if (res.response_name === "Critical Error Occured") {
                console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retrying with ${local_resources.critical_retry_command[res.response_reason]}`);
                for (let i = 0; i < local_resources.critical_retry_command[res.response_reason].length; i++) {
                    let res2 = await this.services(local_resources.critical_retry_command[res.response_reason][i]);
                    console.log(`${section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retry Response ${JSON.stringify(res2)} ${res2.response_reason}`);
                    if (res2.response_name !== "Command Completed") {
                        return { result: "Error", name: res2.response_name };
                    }
                }
                return "Done";
            } else if (res.response_name === "Critical Unknown Error Occured") {
                return { result: "Error", name: res.response_name };
            } else if (res.response_name === "Command Incomplete") {
                return { result: "Error", name: res.response_name };
            } else if (res.response_name === "Unknown Error Occured") {
                return { result: "Error", name: res.response_name };
            }else if (res.response_name === "Promise Error Occured") {
                return { result: "Error", name: res.response_name };
            } else if (res.response_name === "Command Completed") {
                return { result: "Done", name: res.response_name };
            } else if (res.response_name === "Serial Write Error Occured") {
                return { result: "Error", name: res.response_name };
            } else {
                return { result: "Error", name: res.response_name };
            }
        } else if (local_resources.critical_retry === false) {
            console.log(`${section} ${this.name}  -> ${cmd.command} Service Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${section} ${this.name}  -> ${cmd.command} Service Task Command Response ${JSON.stringify(res)}`);
            if (res.response_name !== "Command Completed") {
                return "Error";
            } else {
                return "Done";
            }
        }
    }
}