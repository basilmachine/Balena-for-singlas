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

    while (true) {
        await sleep(5000);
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

        await sleep(5000);
        promise = blender.waitForMessage('{B2,BGG,', 20000);
        try {
            let res = await blender.writeData(JSON.stringify({ command: "bgantry_goto", speed: "150", position: "140" }));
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