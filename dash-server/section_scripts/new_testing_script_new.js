"use strict";

const axios = require("axios");
const { spawn } = require("child_process");
const waitForValueChange = require("../modules_connect/modules_connect");
const SerialPortHandler = require('../SerialStructure/serialCommunication_new');
const express = require('express');
const WebSocket = require("ws");
const app = express();
const { waitForMessageWS, wss } = require("../websocket/web_socket_server");

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const wsSendWS = (event, data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ event, data }));
        }
    });
}

function check_res(res) {
    if (res === "Error") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        // wsSend("error_logs", { message: `${JSON.stringify(res)}` });
        throw new Error(`${JSON.stringify(res)}`);
    }
}

const refx = new SerialPortHandler('REFX', 115200); // Replace with your port
const l1 = new SerialPortHandler('L1', 115200); // Replace with your port
const l4 = new SerialPortHandler('L4', 115200); // Replace with your port
const bg1 = new SerialPortHandler('B1', 115200); // Replace with your port
const bg2 = new SerialPortHandler('B2', 115200); // Replace with your port
const bc1 = new SerialPortHandler('C1', 115200); // Replace with your port
const bc2 = new SerialPortHandler('C2', 115200); // Replace with your port

let choose = {
    section1: false,
    section2: false
};

let machineTask = {
    task: "",
    flag: false
};

let machineStatus = {
    section1: false,
    section2: false,
    get default() {
        return (this.section1 || this.section2);
    }
}

let machineOrders = {
    section1: "",
    section2: "",
    stage1: "Clear",
    stage2: "Clear"
}

let liquidPlatform = {
    flag: false
}

let section1 = {
    flag: false
}

let section2 = {
    flag: false
}

app.get("/homing", async (req, res) => {
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
        machineTask.task = "Homing";
        machineTask.flag = true;
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    }
});

app.get('/recipe_to_local_s1', async (req, res) => {
    if (machineTask.flag === false && machineStatus.default === true) {
        console.log(`Section1: Recipe: ${JSON.stringify(req.query)}`);
        if (req.query.recipe === 'Glass Clean') {
            req.query.Water = '350';
        }
        machineTask.task = req.query;
        machineTask.flag = true;
        choose.section1 = true;
        choose.section2 = false;
        res.status(200).send("OK");
    } else if (machineStatus.default === false) {
        wsSend("error_logs", { message: "Machine not Active" });
        console.log(`"error_logs", { message: "Machine not Active" }`);
        res.status(200).send("OK");
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get('/recipe_to_local_s2', async (req, res) => {
    if (machineTask.flag === false && machineStatus.default === true) {
        console.log(`Section2: Recipe: ${JSON.stringify(req.query)}`);
        if (req.query.recipe === 'Glass Clean') {
            req.query.Water = '350';
        }
        machineTask.task = req.query;
        machineTask.flag = true;
        choose.section2 = true;
        choose.section1 = false;
        res.status(200).send("OK");
    } else if (machineStatus.default === false) {
        wsSend("error_logs", { message: "Machine not Active" });
        console.log(`"error_logs", { message: "Machine not Active" }`);
        res.status(200).send("OK");;
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const port = new SerialPort({
    path: '/dev/ttyTS',
    baudRate: 115200,
    dataBits: 8,
    parity: 'none',
    stopBits: 1,
    flowControl: false,
    autoOpen: false,
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

port.open((err) => {
    if (err) {
        return console.log('Touch Screen -> Error opening port: ', err.message);
    }
    console.log('Touch Screen -> Serial Port Opened');
});

port.on('close', () => {
    console.log(`${this.section} ${this.name}  -> Port closed`);
});

port.on('error', (err) => {
    console.log('Touch Screen -> Error: ', err.message);
});

parser.on('data', async (msg) => {
    try {
        console.log('Touch Screen -> Data received: ', msg.toString());
        const data = JSON.parse(msg.toString());
        if (data["Task"] === "AllTubePriming") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "" && machineStatus.section1 === true && machineStatus.section2 === true) {
                machineTask.task = "All Tube Priming";
                machineTask.flag = true;
            } else if (machineTask.flag === true) {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            } else if (machineStatus.section1 === false && machineStatus.section2 === false) {
                wsSend("error_logs", { message: "Machine is Inactive" });
                console.log(`"error_logs", { message: "Machine is Inactive" }`);
            } else if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
                wsSend("error_logs", { message: "Machine is Busy" });
                console.log(`"error_logs", { message: "Machine is Busy" }`);
            } else {
                wsSend("error_logs", { message: "Unknown Error" });
                console.log(`"error_logs", { message: "Unknown Error" }`);
            }
        } else if (data["Task"] === "AllTubeCleaning") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                machineTask.task = "All Tube Cleaning";
                machineTask.flag = true;
            } else if (machineTask.flag === true) {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            } else if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
                wsSend("error_logs", { message: "Machine is Busy" });
                console.log(`"error_logs", { message: "Machine is Busy" }`);
            } else {
                wsSend("error_logs", { message: "Unknown Error" });
                console.log(`"error_logs", { message: "Unknown Error" }`);
            }
        } else if (data["Task"] === "BlenderCleaning") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                machineTask.task = "Blender Clean";
                machineTask.flag = true;
            } else if (machineTask.flag === true) {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            } else if (machineStatus.section1 === false && machineStatus.section2 === false) {
                wsSend("error_logs", { message: "Machine is Inactive" });
                console.log(`"error_logs", { message: "Machine is Inactive" }`);
            } else if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
                wsSend("error_logs", { message: "Machine is Busy" });
                console.log(`"error_logs", { message: "Machine is Busy" }`);
            } else {
                wsSend("error_logs", { message: "Unknown Error" });
                console.log(`"error_logs", { message: "Unknown Error" }`);
            }
        } else if (data["Task"] === "Homing") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                machineTask.task = "Homing";
                machineTask.flag = true;
            } else {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            }
        } else if (data["Task"] === "WaterStart") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                console.log("Priming", ' -> Doing Liquid 1 Start');
                let res = await l1.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 1 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Start Done');
                console.log();
            }
        } else if (data["Task"] === "WaterStop") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                console.log("Priming", ' -> Doing Liquid 1 Stop');
                let res = await l1.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 1 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Stop Done');
                console.log();
            }
        } else if (data["Task"] === "MilkStart") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                console.log("Priming", ' -> Doing Liquid 1 Start');
                let res = await l4.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 1 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Start Done');
                console.log();
            }
        } else if (data["Task"] === "MilkStop") {
            if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
                console.log("Priming", ' -> Doing Liquid 1 Stop');
                let res = await l4.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 1 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Stop Done');
                console.log();
            }
        } else if (data["Task"] === "CurdStart") {
            // if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
            //     console.log("Priming", ' -> Doing Liquid 1 Start');
            //     let res = await l6.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
            //     if (res !== 1) {
            //         console.log("Priming", ' -> Doing Liquid 1 Start Error');
            //         wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Start Error` });
            //     }
            //     console.log("Priming", ' -> Doing Liquid 1 Start Done');
            //     console.log();
            // }
        } else if (data["Task"] === "CurdStop") {
            // if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
            //     console.log("Priming", ' -> Doing Liquid 1 Stop');
            //     let res = await l6.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
            //     if (res !== 1) {
            //         console.log("Priming", ' -> Doing Liquid 1 Stop Error');
            //         wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Stop Error` });
            //     }
            //     console.log("Priming", ' -> Doing Liquid 1 Stop Done');
            //     console.log();
            // }
        } else if (data["Task"] === "Blending" && data["Station"] === "Station1") {
            if (machineTask.flag === false && machineStatus.section1 === true) {
                machineTask.task = data;
                machineTask.flag = true;
                choose.section1 = true;
                choose.section2 = false;
            } else if (machineStatus.section1 === false) {
                wsSend("error_logs", { message: "Section1 not Active" });
                console.log(`"error_logs", { message: "Section1 not Active" }`);
            } else if (machineTask.flag === true) {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            } else {
                wsSend("error_logs", { message: "Unknown Error" });
                console.log(`"error_logs", { message: "Unknown Error" }`);
            }
        } else if (data["Task"] === "Blending" && data["Station"] === "Station2") {
            if (machineTask.flag === false && machineStatus.section2 === true) {
                machineTask.task = data;
                machineTask.flag = true;
                choose.section2 = true;
                choose.section1 = false;
            } else if (machineStatus.section2 === false) {
                wsSend("error_logs", { message: "Section2 not Active" });
                console.log(`"error_logs", { message: "Section2 not Active" }`);
            } else if (machineTask.flag === true) {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            } else {
                wsSend("error_logs", { message: "Unknown Error" });
                console.log(`"error_logs", { message: "Unknown Error" }`);
            }
        } else if (data["Task"] === "FetchRecipe") {
            if (machineTask.flag === false && machineOrders.section1 === '' && machineOrders.section2 === true) {
                let recipes = [];
                await axios.get(`https://machine-users.onrender.com/recipes?userId=${process.env.userId}`, { timeout: 10000 }).then(async (res) => {
                    console.log(JSON.stringify(res.data))
                    res.data.forEach(element => {
                        let local_recipe = {};
                        local_recipe.name = element.name;
                        local_recipe.bpattern = element.blending;
                        element.RecipeLiquid.forEach(liquid => {
                            local_recipe[liquid.label] = liquid.quantity;
                        });
                        recipes.push(local_recipe);
                    });
                    console.log(recipes);
                    touch_screen_write({ Task: 4 });
                    await sleep(1000);
                    for (let recipe of recipes) {
                        recipe.Task = 3;
                        recipe.Recipe = recipe.name;
                        delete recipe.name;
                        touch_screen_write(recipe);
                        await sleep(500);
                    }
                }).catch(err => { console.log(err.message); wsSend("error_logs", { message: "Unable to fetch Recipes" }); });
            } else {
                wsSend("error_logs", { message: "Machine Busy" });
                console.log(`"error_logs", { message: "Machine Busy" }`);
            }
        }
    } catch (e) {
        console.log("Touch Screen Error -> ", e.message);
        console.log('Touch Screen -> Data received: ', msg.toString());
    }
});

function touch_screen_write(data) {
    port.write(data + '\n', (err) => {
        if (err) {
            console.log(`Touch Screen -> Write error: ${err.message}`);
        } else {
            console.log(`Touch Screen -> Sent: ${data}`);
        }
    });
}

const wsSendTS = (event, data) => {
    if (event === "error_logs") {
        touch_screen_write(JSON.stringify({ "Task": 2, "LOG": data.message }));
    } else if (event === "station1") {
        touch_screen_write(JSON.stringify({ "Task": 1, "Station": "1", "Status": data.stage, "Recipe": data.drinkName }));
    } else if (event === "station2") {
        touch_screen_write(JSON.stringify({ "Task": 1, "Station": "2", "Status": data.stage, "Recipe": data.drinkName }));
    }
}

const wsSend = (event, data) => {
    try {
        wsSendTS(event, data);
    } catch (e) {
        console.log();
    }
    try {
        wsSendWS(event, data);
    } catch (e) {
        console.log();
    }
}

async function reset() {
    await refx.combine_commands("Homing1", { mod: "REFL", command: "set_color", station: "1", color: "2" });
    await refx.combine_commands("Homing2", { mod: "REFL", command: "set_color", station: "2", color: "2" });
    wsSend("station1", { stage: "Clear", drinkName: "" });
    wsSend("station2", { stage: "Clear", drinkName: "" });
    console.log(`"station1", { stage: "Clear", drinkName: "" }`);
    console.log(`"station2", { stage: "Clear", drinkName: "" }`);
    const reset_section1 = async () => {

        const run1 = async () => {
            let res = await bg1.combine_commands("Homing1", { command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await bg1.combine_commands("Homing1", { command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands("Homing1", { mod: "REF1", command: "left_home_ref1", sp: '1000' });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands("Homing2", { mod: "REF1", command: "home_ref1", sp: '10000' });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await bg1.sleep(5000);
            let res = await bc1.combine_commands("Homing1", { command: "drain_open" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);

        machineStatus.section1 = true;
    }

    const reset_section2 = async () => {

        const run1 = async () => {
            let res = await bg2.combine_commands("Homing2", { command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await bg2.combine_commands("Homing2", { command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands("Homing2", { mod: "REF2", command: "right_home_ref2", sp: '1000' });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands("Homing2", { mod: "REF2", command: "home_ref2", sp: '10000' });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await bg2.sleep(5000);
            let res = await bc2.combine_commands("Homing2", { command: "drain_open" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);
        machineStatus.section2 = true;
    }

    let is_liquid = false;

    const liq_sec = async (liq, section) => {
        await l1.sleep(3000);
        try {
            liq.section = section;
            let res = await liq.combine_commands("HomingL", { command: "get_Liq_lms" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") {
                is_liquid = true;
            }
            check_res(res);
        } catch (e) {
            console.log("HomingL ->", e.message);
            is_liquid = true;
        }
    }

    const run_reset_section1 = async () => {
        try {
            await reset_section1();
        } catch (e) {
            // let res = await refx.combine_commands("Homing1", { mod: "REF1", command: "dd_ref1" });
            // console.log(`Outer: ${JSON.stringify(res)}\n`);
            // check_res(res);
            console.log("Homing1 ->", e.message);
            machineStatus.section1 = false;
            console.log(machineStatus);
        }
    }

    const run_reset_section2 = async () => {
        try {
            await reset_section2();
        } catch (e) {
            // let res = await refx.combine_commands("Homing2", { mod: "REF2", command: "dd_ref2" });
            // console.log(`Outer: ${JSON.stringify(res)}\n`);
            // check_res(res);
            console.log("Homing2 ->", e.message);
            machineStatus.section2 = false;
            console.log(machineStatus);
        }
    }

    await Promise.all([run_reset_section1(), run_reset_section2(), liq_sec(l1, "HomingL"), liq_sec(l4, "HomingL")]);

    if (is_liquid) {
        machineStatus.section1 = false;
        machineStatus.section2 = false;
    }

    machineOrders.section1 = "";
    machineOrders.section2 = "";
    section1.flag = false;
    section2.flag = false;
    liquidPlatform.flag = false;
    if (machineStatus.section1 === false && machineStatus.section2 === false) {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` }));
        await refx.combine_commands("Homing1", { mod: "REFL", command: "set_color", station: "1", color: "2" });
        await refx.combine_commands("Homing2", { mod: "REFL", command: "set_color", station: "2", color: "2" });
    } else if ((machineStatus.section1 === false && machineStatus.section2 === true) || (machineStatus.section1 === true && machineStatus.section2 === false)) {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` }));
        if (machineStatus.section2 === true) {
            await refx.combine_commands("Homing1", { mod: "REFL", command: "set_color", station: "1", color: "2" });
            await refx.combine_commands("Homing2", { mod: "REFL", command: "set_color", station: "2", color: "1" });
        } else if (machineStatus.section1 === true) {
            await refx.combine_commands("Homing1", { mod: "REFL", command: "set_color", station: "1", color: "1" });
            await refx.combine_commands("Homing2", { mod: "REFL", command: "set_color", station: "2", color: "2" });
        }
    } else {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` }));
        await refx.combine_commands("Homing1", { mod: "REFL", command: "set_color", station: "1", color: "1" });
        await refx.combine_commands("Homing2", { mod: "REFL", command: "set_color", station: "2", color: "1" });
    }
}

async function liquids(task, section) {

    async function liquid1() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL1) * Number(recipe_l.L1)) + Number(process.env.cL1));
        if (Number(recipe_l.L1) > 0) {
            console.log(section, ' -> Liquid 1 M: ', process.env.mL1);
            console.log(section, ' -> Liquid 1 C: ', process.env.cL1);
            console.log(section, ' -> Liquid 1 Weight: ', recipe_l.L1);
            console.log(section, ' -> Doing Liquid 1 Run Pulse', steps);
            let res = await l1.combine_commands(section, { command: "stepper_motor_run_volume", speed: "8500", steps: `${steps}`, direction: "0", duration: "45000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 1 Dispensing Error" });
            check_res(res);
        }
    }

    async function liquid4() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL4) * Number(recipe_l.L4)) + Number(process.env.cL4));
        if (Number(recipe_l.L4) > 0) {
            console.log(section, ' -> Liquid 4 M: ', process.env.mL4);
            console.log(section, ' -> Liquid 4 C: ', process.env.cL4);
            console.log(section, ' -> Liquid 4 Weight: ', recipe_l.L4);
            console.log(section, ' -> Doing Liquid 4 Run Pulse', steps);
            let res = await l4.combine_commands(section, { command: "stepper_motor_run_volume", speed: "8500", steps: `${steps}`, direction: "0", duration: "45000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 4 Dispensing Error" });
            check_res(res);
        }
    }

    await Promise.all([liquid1(), liquid4()]);
}

async function blending(task, section, blender) {
    const blending_pattern = task.bpattern.toLowerCase();
    console.log(`Blending Patter: ${blending_pattern}`);
    let start = Date.now();
    if (blending_pattern === "medium") {
        let res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(500);

        res = await blender.combine_commands(section, { command: "bgantry_goto_with_steps", speed: "150", given_position: "138", delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands(section, { command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(3000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "70" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands(section, { command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "high") {
        let res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands(section, { command: "bgantry_goto_with_steps", speed: "150", given_position: "138", delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands(section, { command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        for (let i = 0; i < 3; i++) {
            res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands(section, { command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands(section, { command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await blender.sleep(3000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "70" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands(section, { command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Medium Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "low") {
        let res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_run_timed", time_ms: "1000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(500);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands(section, { command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Low Blending Pattern Time taken: ${end - start} ms`);
    } else {
        let res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands(section, { command: "bgantry_goto_with_steps", speed: "150", given_position: "138", delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands(section, { command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "138" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(3000);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "70" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands(section, { command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands(section, { command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands(section, { command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    }
}

async function old_blender_clean(section, cleaning, blender) {
    let res = await cleaning.combine_commands(section, { command: "drain_close" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands(section, { command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await cleaning.combine_commands(section, { command: "pump_run_timed", "time_ms": "5000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands(section, { command: "blender_run_timed", "time_ms": "6000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    const bg_do = async () => {
        let res = await blender.combine_commands(section, { command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const cm_do = async () => {
        let res = await cleaning.combine_commands(section, { command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([bg_do(), cm_do()]);
}

async function new_blender_clean(section, cleaning, blender) {
    let res = await blender.combine_commands(section, { command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands(section, { command: "set_mode", mode: "1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands(section, { command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    const r1 = async () => {
        await cleaning.sleep(2000);
        let res = await cleaning.combine_commands(section, { command: "drain_close" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await cleaning.sleep(6000);

        res = await cleaning.combine_commands(section, { command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r2 = async () => {
        await blender.sleep(5000);
        let res = await blender.combine_commands(section, { command: "blender_run_timed", "time_ms": "10000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r3 = async () => {
        let res = await cleaning.combine_commands(section, { command: "pump_run_timed", "time_ms": "12000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([r1(), r2(), r3()]);

    res = await blender.combine_commands(section, { command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
}

async function all_tube_priming() {
    try {
        let res = await refx.combine_commands("AllTubePriming Section1", { mod: "REF1", command: "right_home_ref1", sp: '1000' });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l1.combine_commands("AllTubePriming Section1", { command: "stepper_motor_run_timed", duration: "12000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await refx.combine_commands("AllTubePriming Section1", { mod: "REF1", command: "home_ref1", sp: '10000' });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

    } catch (e) {
        console.log(e.message);
        machineStatus.section1 = false;
    }

    try {
        let res = await refx.combine_commands("AllTubePriming Section2", { mod: "REF2", command: "left_home_ref2", sp: '1000' });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l4.combine_commands("AllTubePriming Section2", { command: "stepper_motor_run_timed", duration: "12000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await refx.combine_commands("AllTubePriming Section2", { mod: "REF2", command: "home_ref2", sp: '10000' });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    } catch (e) {
        console.log(e.message);
        machineStatus.section2 = false;
    }

    if (machineStatus.section1 === false && machineStatus.section2 === false) {
        console.log("Both sections failed");
        throw new Error("Both sections failed");
    }
}

async function all_tube_cleaning() {
    const liquid_process = async (liquid) => {
        await sleep((Math.floor(Math.random() * 5) + 1) * 1000);
        let res = await liquid.services("AllTubeCleaning", { command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "25000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        for (let i = 1; i <= 30; i++) {
            res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "2000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "1", duration: "1000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "15000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([liquid_process(l1), liquid_process(l4)]);
}

async function recipe_section1() {
    await waitForValueChange(section1, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);

    await refx.combine_commands("Section1", { mod: "REFL", command: "set_color", station: "1", color: "2" });

    liquidPlatform.flag = true;

    let res = await refx.combine_commands("Section1", { mod: "REF1", command: "right_home_ref1", sp: '1000' });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"LiquidDispensing\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage1 = "Liquid Dispensing";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe }));
    try {
        await liquids(machineOrders.section1, 'Section1');
    } catch (e) {
        console.log(e.message);
        throw new Error("Section1 -> Liquids Dispensing Error");
    }

    res = await refx.combine_commands("Section1", { mod: "REF1", command: "jog_left_ref1", sp: "10000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"BlendingProcess\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    wsSend("station1", {
        stage: "Blending", drinkName: machineOrders.section1.recipe,
        "L1": machineOrders.section1.L1,
        "L4": machineOrders.section1.L4,
        "L6": machineOrders.section1.L6
    });
    console.log(`"station1", {
        stage: "Blending", drinkName: machineOrders.section1.recipe,
        "Milk": machineOrders.section1.Milk,
        "Water": machineOrders.section1.Water,
        "Curd": machineOrders.section1.Curd,
        "Cool-M": machineOrders.section1.CoolM
    }`);
    try {
        if (machineOrders.section1 !== "Priming") {
            await Promise.all([blending(machineOrders.section1, 'Section1', bg1)/*, blender_clean1("Section1", bg1)*/]);
        }
    } catch (e) {
        console.log(e.message);
        throw new Error("Section1 -> Blending1 Pattern Error");
    }

    await refx.combine_commands("Section1", { mod: "REFL", command: "set_color", station: "1", color: "3" });

    res = await refx.combine_commands("Section1", { mod: "REF1", command: "home_ref1", sp: '10000' });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderCompleted\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage1 = "Order Completed";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe }));

    await new_blender_clean("Section1", bc1, bg1);

    // res = await refx.combine_commands("Section1", { mod: "REF1", command: "dd_ref1" });
    // console.log(`Outer: ${JSON.stringify(res)}\n`);
    // check_res(res);

    section1.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"Done\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?isSuccess=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage1 = "Clear";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe }));
    machineOrders.section1 = "";

    await refx.combine_commands("Section1", { mod: "REFL", command: "set_color", station: "1", color: "1" });
}

async function recipe_section2() {
    await waitForValueChange(section2, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);

    await refx.combine_commands("Section2", { mod: "REFL", command: "set_color", station: "2", color: "2" });
    liquidPlatform.flag = true;

    let res = await refx.combine_commands("Section2", { mod: "REF2", command: "left_home_ref2", sp: '1000' });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"LiquidDispensing\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage2 = "Liquid Dispensing";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe }));
    try {
        await liquids(machineOrders.section2, 'Section2');
    } catch (e) {
        console.log(e.message);
        throw new Error("Liquids Dispensing Error");
    }

    res = await refx.combine_commands("Section2", { mod: "REF2", command: "jog_right_ref2", sp: '10000' });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"BlendingProcess\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    wsSend("station2", {
        stage: "Blending", drinkName: machineOrders.section2.recipe,
        "L1": machineOrders.section2.L1,
        "L4": machineOrders.section2.L4,
        "L6": machineOrders.section2.L6
    });
    console.log(`"station2", {
        stage: "Blending", drinkName: machineOrders.section2.recipe,
        "Milk": machineOrders.section2.Milk,
        "Water": machineOrders.section2.Water,
        "Curd": machineOrders.section2.Curd,
        "Cool-M": machineOrders.section2.CoolM
    }`);
    try {
        if (machineOrders.section2 !== "Priming") {
            await Promise.all([blending(machineOrders.section2, 'Section2', bg2)/*, blender_clean1("Section2", bg2)*/]);
        }
    } catch (e) {
        console.log(e.message);
        throw new Error("Section2 -> Blending2 Pattern Error");
    }

    await refx.combine_commands("Section2", { mod: "REFL", command: "set_color", station: "2", color: "3" });

    res = await refx.combine_commands("Section2", { mod: "REF2", command: "home_ref2", sp: '10000' });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderCompleted\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage2 = "Order Completed";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe }));

    await new_blender_clean("Section2", bc2, bg2);

    // res = await refx.combine_commands("Section2", { mod: "REF2", command: "dd_ref2" });
    // console.log(`Outer: ${JSON.stringify(res)}\n`);
    // check_res(res);

    section2.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"Done\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?isSuccess=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage2 = "Clear";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe }`);
    machineOrders.section2 = "";
    await refx.combine_commands("Section2", { mod: "REFL", command: "set_color", station: "2", color: "1" });
}

async function machine_process() {
    while (true) {
        try {
            await waitForValueChange(machineTask, true, 9000000000000);
            if (machineTask.task === "Blender Clean" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "Blender Cleaning Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "Blender Cleaning Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- Blender Cleaning" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                await axios.post(`http://localhost:3000/activity_logger?activity_name=BlenderCleaning`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                await reset();
                const clean_blender1 = async () => {
                    if (machineStatus.section1 === true) {
                        try {
                            await old_blender_clean("Blender Cleaning1", bc1, bg1);
                            await new_blender_clean("Blender Cleaning1", bc1, bg1);
                        } catch (e) {
                            console.log(e.message);
                            machineStatus.section1 = false;
                        }
                    }
                }

                const clean_blender2 = async () => {
                    if (machineStatus.section2 === true) {
                        try {
                            await old_blender_clean("Blender Cleaning2", bc2, bg2);
                            await new_blender_clean("Blender Cleaning2", bc2, bg2);
                        } catch (e) {
                            console.log(e.message);
                            machineStatus.section2 = false;
                        }
                    }
                }

                await Promise.all([clean_blender1(), clean_blender2()]);
            } else if (machineTask.task === "Homing" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "Homing Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "Homing Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- Manual Homing" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                await axios.post(`http://localhost:3000/activity_logger?activity_name=ManualHoming`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                try {
                    await reset();
                } catch (e) {
                    console.log(e.message);
                }
            } else if (machineTask.task === "All Tube Priming" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "All Tube Priming Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "All Tube Priming Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- All Tube Priming" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                await axios.post(`http://localhost:3000/activity_logger?activity_name=AllTubePriming`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                try {
                    await all_tube_priming();
                } catch (e) {
                    console.log(e.message);
                    machineStatus.section1 = false;
                    machineStatus.section2 = false;
                }
            } else if (machineTask.task === "All Tube Cleaning" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "All Tube Cleaning Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "All Tube Cleaning Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- All Tube Cleaning" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                await axios.post(`http://localhost:3000/activity_logger?activity_name=AllTubeCleaning`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                try {
                    await all_tube_cleaning();
                } catch (e) {
                    console.log(e.message);
                    machineStatus.section1 = false;
                    machineStatus.section2 = false;
                }
            } else if (machineStatus.default === true) {
                if (choose.section1 === true && machineStatus.section1 === false) {
                    wsSend("error_logs", { message: "Only Section2 is Active" });
                    console.log(`"error_logs", { message: "Only Section2 is Active" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section1 === false;
                    continue;
                } else if (choose.section1 === true && machineOrders.section1 !== "") {
                    wsSend("error_logs", { message: "Section1 is Busy" });
                    console.log(`"error_logs", { message: "Section1 is Busy" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section1 === false;
                    continue;
                } else if (choose.section2 === true && machineStatus.section2 === false) {
                    wsSend("error_logs", { message: "Only Section1 is Active" });
                    console.log(`"error_logs", { message: "Only Section1 is Active" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section2 === false;
                    continue;
                } else if (choose.section2 === true && machineOrders.section2 !== "") {
                    wsSend("error_logs", { message: "Section2 is Busy" });
                    console.log(`"error_logs", { message: "Section2 is Busy" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section2 === false;
                    continue;
                }

                if (machineStatus.section1 === true && machineOrders.section1 === "" && choose.section1 === true) {
                    choose.section1 = false;
                    let promise = refx.waitForMessage("{REF1,IR1,");
                    let res = await refx.combine_commands("Section1", { mod: "REF1", command: "getR1IRs" });
                    let response = await promise;
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (response === "{REF1,IR1,0}") {
                        let res = await refx.combine_commands("Section1", { mod: "REF1", command: "left_home_ref1", sp: '10000' });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands("Section1", { mod: "REF1", command: "home_ref1", sp: '10000' });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section1 = machineTask.task;
                    section1.flag = true;
                    machineOrders.stage1 = "Order Accepted";
                    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
                    console.log(`"station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 }`);
                    spawn(`echo "Incoming Order S1:- ${JSON.stringify(machineOrders.section1)}" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    await axios.post(`http://localhost:3000/recipe_logger?recipe_name=${machineOrders.section1.recipe}&blending_pattern=${machineOrders.section1.bpattern || machineOrders.section1.BlendingPattern}&l1=${machineOrders.section1.L1}&l2=${machineOrders.section1.L2}&l3=${machineOrders.section1.L3}&l4=${machineOrders.section1.L4}&l5=${machineOrders.section1.L5}&l6=${machineOrders.section1.L6}&section=Section1&stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderAccepted\r\n"}`).then(res => { console.log(res.data); machineOrders.section1.id1 = res.data.id; }).catch(err => console.log(err.message));

                } else if (machineStatus.section2 === true && machineOrders.section2 === "" && choose.section2 === true) {
                    choose.section2 = false;
                    let promise = refx.waitForMessage("{REF2,IR2,");
                    let res = await refx.combine_commands("Section2", { mod: "REF2", command: "getR2IRs" });
                    let response = await promise;
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (response === "{REF2,IR2,0}") {
                        let res = await refx.combine_commands("Section2", { mod: "REF2", command: "right_home_ref2", sp: '1000' })
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands("Section2", { mod: "REF2", command: "home_ref2", sp: '10000' });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section2 = machineTask.task;
                    section2.flag = true;
                    machineOrders.stage2 = "Order Accepted";
                    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
                    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 }`);
                    spawn(`echo "Incoming Order S2:- ${JSON.stringify(machineOrders.section2)}" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    await axios.post(`http://localhost:3000/recipe_logger?recipe_name=${machineOrders.section2.recipe}&blending_pattern=${machineOrders.section2.bpattern || machineOrders.section2.BlendingPattern}&l1=${machineOrders.section2.L1}&l2=${machineOrders.section2.L2}&l3=${machineOrders.section2.L3}&l4=${machineOrders.section2.L4}&l5=${machineOrders.section2.L5}&l6=${machineOrders.section2.L6}&section=Section2&stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderAccepted\r\n"}`).then(res => { console.log(res.data); machineOrders.section2.id2 = res.data.id; }).catch(err => console.log(err.message));
                }

            }
        }
        catch (e) {
            console.log(e.message);
        }
        machineTask.task = "";
        machineTask.flag = false;
    }
}

(async () => {

    while (true) {
        if (refx.isConnected === true &&
            refx.isConnected === true &&
            bg1.isConnected === true &&
            bg2.isConnected === true &&
            bg1.isConnected === true &&
            bg2.isConnected === true &&
            l1.isConnected === true &&
            // l2.isConnected === true &&
            l4.isConnected === true &&
            // l6.isConnected === true &&
            refx.isConnected === true) {
            console.log('****************************All Modules Connected****************************');
            await refx.sleep(5000);
            refx.port.flush();
            refx.port.drain();
            refx.port.flush();
            refx.port.drain();
            bg1.port.flush();
            bg1.port.drain();
            bg2.port.flush();
            bg2.port.drain();
            bg1.port.flush();
            bg1.port.drain();
            bg2.port.flush();
            bg2.port.drain();
            l1.port.flush();
            l1.port.drain();
            // l2.port.flush();
            // l2.port.drain();
            l4.port.flush();
            l4.port.drain();
            // l6.port.flush();
            // l6.port.drain();
            refx.port.flush();
            refx.port.drain();
            break;
        }
        await refx.sleep(1000);
    }

    try {
        spawn(`echo "Incoming Activity:- Auto Homing" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
        await reset();
    } catch (e) {
        console.log(e.message);
    }


    const run_recipe_section1 = async () => {
        while (true) {
            try {
                await recipe_section1();
            } catch (e) {
                const reset1_small = async () => {

                    const run1 = async () => {
                        let res = await bg1.combine_commands("Section1 Homing", { command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await bg1.combine_commands("Section1 Homing", { command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands("Section1 Homing", { mod: "REF1", command: "left_home_ref1", sp: '1000' });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands("Section1 Homing", { mod: "REF1", command: "home_ref1", sp: '10000' });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await bc1.combine_commands("Section1 Homing", { command: "drain_open" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    await Promise.all([run1(), run2()]);
                }

                try {
                    await reset1_small();
                    liquidPlatform.flag = false;
                } catch (e) {
                    console.log(e.message);
                    // let res = await refx.combine_commands("Section1 Homing", { mod: "REF1", command: "dd_ref1" });
                    // console.log(`Outer: ${JSON.stringify(res)}\n`);
                }
                console.log(e.message);
                machineStatus.section1 = false;
                machineOrders.section1 = "";
                section1.flag = false;
            }
        }
    }

    const run_recipe_section2 = async () => {
        while (true) {
            try {
                await recipe_section2();
            } catch (e) {
                const reset2_small = async () => {

                    const run1 = async () => {
                        let res = await bg2.combine_commands("Section2 Homing", { command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await bg2.combine_commands("Section2 Homing", { command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands("Section2 Homing", { mod: "REF2", command: "right_home_ref2", sp: '1000' })
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands("Section2 Homing", { mod: "REF2", command: "home_ref2", sp: '10000' });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await bc2.combine_commands("Section2 Homing", { command: "drain_open" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    await Promise.all([run1(), run2()]);
                }

                try {
                    await reset2_small();
                    liquidPlatform.flag = false;
                } catch (e) {
                    console.log(e.message);
                    // let res = await refx.combine_commands("Section2 Homing", { mod: "REF2", command: "dd_ref2" });
                    // console.log(`Outer: ${JSON.stringify(res)}\n`);
                }
                console.log(e.message);
                machineStatus.section2 = false;
                machineOrders.section2 = "";
                section2.flag = false;
            }
        }
    }

    await Promise.all([run_recipe_section1(), run_recipe_section2(), machine_process()]);
})();