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

(async () => {

    let blender = new SerialPortHandler('B2', 115200, "Blender2");

    await sleep(4000);

    let promise = blender.waitForMessage('{B2,BGH,', 20000);
    try {
        let res = await blender.writeData(JSON.stringify({ command: "bgantry_home" }));
        if (res === 1) {
        }
    } catch (e) {
        throw new Error("Serial Write Error Occured");
    }
    let wres = await promise;
    if (wres.indexOf("{B2,BGH,CL}") === -1) {
        throw new Error("Blender2 Stall Error Occured");
    }

    while (true) {
        let promise = blender.waitForMessage('{B2,BGG,', 20000);
        try {
            let res = await blender.writeData(JSON.stringify({ command: "bgantry_goto", speed: "255", position: "50" }));
            if (res === 1) {
            }
        } catch (e) {
            throw new Error("Serial Write Error Occured");
        }
        let wres = await promise;
        if (wres.indexOf("{B2,BGG,CL}") === -1) {
            throw new Error("Blender2 Stall Error Occured");
        }

        promise = blender.waitForMessage('{B2,SM,', 20000);
        try {
            let res = await blender.writeData(JSON.stringify({ command: "set_mode", mode: "1" }));
            if (res === 1) {
            }
        } catch (e) {
            throw new Error("Serial Write Error Occured");
        }
        wres = await promise;
        if (wres.indexOf("{B2,SM,1}") === -1) {
            throw new Error("Blender2 Stall Error Occured");
        }

        promise = blender.waitForMessage('{B2,BGG,', 20000);
        try {
            let res = await blender.writeData(JSON.stringify({ command: "bgantry_goto", speed: "255", position: "300" }));
            if (res === 1) {
            }
        } catch (e) {
            throw new Error("Serial Write Error Occured");
        }
        wres = await promise;
        if (wres.indexOf("{B2,BGG,CL}") === -1) {
            throw new Error("Blender2 Stall Error Occured");
        }

    }

})();