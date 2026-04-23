'use strict';
const SerialPortHandler = require('../SerialStructure/serialCommunication');
const sleep = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

function check_res(res, err_msg) {
    if (res.response_name !== "Command Completed") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(err_msg);
    }
}

const l5 = new SerialPortHandler('L3', 115200, "Connecting"); // Replace with your port

(async () => {
    await sleep(4000);
    let count = 1;
    while (true) {
        console.log(`Run: ${count}`);
        let res = await l5.services({ command: "stepper_motor_run_timed", speed: `${process.argv[2]}`, direction: "0", duration: `${process.argv[3]}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        count++;
        await sleep(parseInt(process.argv[4]));
    }
})();
