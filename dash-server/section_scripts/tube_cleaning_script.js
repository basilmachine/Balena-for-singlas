"use strict";

const SerialPortHandler = require('../SerialStructure/serialCommunication');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function check_res(res, err_msg) {
    if (res.response_name !== "Command Completed") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(`${JSON.stringify(res)}`);
    }
}

let liquids = [];
let l1, l2, l3, l4, l5, l6;

if (process.argv.length < 6) {
    console.log("Please provide the recipe file name");
    process.exit(0);
}

for (let i = 0; i < process.argv[2].length; i++) {
    if (process.argv[2][i] === "1") {
        l1 = new SerialPortHandler('L1', 115200, "Liquids");
        liquids.push(l1);
    } else if (process.argv[2][i] === "2") {
        l2 = new SerialPortHandler('L2', 115200, "Liquids");
        liquids.push(l2);
    } else if (process.argv[2][i] === "3") {
        l3 = new SerialPortHandler('L3', 115200, "Liquids");
        liquids.push(l3);
    } else if (process.argv[2][i] === "4") {
        l4 = new SerialPortHandler('L4', 115200, "Liquids");
        liquids.push(l4);
    } else if (process.argv[2][i] === "5") {
        l5 = new SerialPortHandler('L5', 115200, "Liquids");
        liquids.push(l5);
    } else if (process.argv[2][i] === "6") {
        l6 = new SerialPortHandler('L6', 115200, "Liquids");
        liquids.push(l6);
    }
}

(async () => {
    await sleep(5000);
    const liquid_process = async (liquid) => {
        await sleep((Math.floor(Math.random() * 5) + 1) * 1000);
        let res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: `${process.argv[3]}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        for (let i = 0; i < parseInt(process.argv[4]); i++) {
            res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "2000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "1", duration: "1000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: `${process.argv[5]}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    let processes = [];
    for (let i = 0; i < liquids.length; i++) {
        processes.push(liquid_process(liquids[i]));
    }

    await Promise.all(processes);
    console.log("Cleaning completed");
    process.exit(0);
})();