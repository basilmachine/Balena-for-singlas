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

let recipe;

if (process.argv.length < 3) {
    console.log('Less Than Needed Input Provided. Exiting');
    process.exit(0);
} else if (process.argv.length > 3) {
    console.log('More Than Needed Input Provided. Exiting');
    process.exit(0);
}

let blender;

(async () => {


    if (process.argv[2] === "1") {
        blender = new SerialPortHandler('B1', 115200, "Blender1");
    } else if (process.argv[2] === "2") {
        blender = new SerialPortHandler('B2', 115200, "Blender2");
    } else {
        console.log("Input Invalid");
        process.exit(0);
    }

    await sleep(4000);

    blender.section = "Only Blender";
    let seal = process.env.seal;
    let max = process.env.max;
    let min = seal - 5;
    let up = seal - 25;
    let start = Date.now();

    let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(500);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(5000);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
    await blender.sleep(500);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(3000);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(1000);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    let end = Date.now();
    console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    process.exit(0);
})();

// process.on('SIGTERM', async() => {
//     if (blender.port && blender.isConnected) {
//         blender.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });

// process.on('SIGINT', async() => {
//     if (blender.port && blender.isConnected) {
//         blender.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });

// process.on('null', async() => {
//     if (blender.port && blender.isConnected) {
//         blender.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });