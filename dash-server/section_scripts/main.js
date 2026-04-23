'use strict';

const SerialPortHandler = require('../SerialStructure/serialCommunication');

const refx1 = new SerialPortHandler('REF1', 115200, 'Connecting'); // Replace with your port
const refx2 = new SerialPortHandler('REF2', 115200, 'Connecting'); // Replace with your port
const l1 = new SerialPortHandler('L1', 115200, "Connecting"); // Replace with your port
const l2 = new SerialPortHandler('L2', 115200, "Connecting"); // Replace with your port
const l4 = new SerialPortHandler('L4', 115200, "Connecting"); // Replace with your port
const l6 = new SerialPortHandler('L6', 115200, "Connecting"); // Replace with your port
const b1 = new SerialPortHandler('B1', 115200, "Connecting"); // Replace with your port
const b2 = new SerialPortHandler('B2', 115200, "Connecting"); // Replace with your port
const c1 = new SerialPortHandler('C1', 115200, "Connecting"); // Replace with your port
const c2 = new SerialPortHandler('C2', 115200, "Connecting"); // Replace with your port

function check_res(res) {
    res = res.response_name;
    if (res === "Unknown Error Occured" || res === "Serial Write Error Occured" || res === "Promise Error Occured" || res === "Command Incomplete") {
        console.log("Exiting");
        process.exit(0);
    }
}

// Handle process exit
// process.on('SIGINT', () => {
//     if (refx1.port && refx1.isConnected) {
//         refx1.port.close();
//     }
//     if (refx2.port && refx2.isConnected) {
//         refx2.port.close();
//     }
//     if (l1.port && l1.isConnected) {
//         l1.port.close();
//     }
//     if (l2.port && l2.isConnected) {
//         l2.port.close();
//     }
//     if (l4.port && l4.isConnected) {
//         l4.port.close();
//     }
//     if (l6.port && l6.isConnected) {
//         l6.port.close();
//     }
//     if (b1.port && b1.isConnected) {
//         b1.port.close();
//     }
//     if (b2.port && b2.isConnected) {
//         b2.port.close();
//     }
//     if (c1.port && c1.isConnected) {
//         c1.port.close();
//     }
//     if (c2.port && c2.isConnected) {
//         c2.port.close();
//     }
//     process.exit();
// });

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const homing = async () => {
    const sec1 = async () => {
        b1.section = "Homing1";
        refx1.section = "Homing1";
        c1.section = "Homing1";

        const run1 = async () => {
            let res = await b1.services({ command: "blender_stop" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await b1.services({ command: "bgantry_home" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx1.services({ command: "left_home" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx1.services({ command: "go_to_homefl" });
            console.log(`Outer: ${res}\n`);
            check_res(res);
        }

        const run2 = async () => {
            let res = await c1.services({ command: "drain_open" });
            console.log(`Outer: ${res}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);
    }

    const sec2 = async () => {
        b2.section = "Homing2";
        refx2.section = "Homing2";
        c2.section = "Homing2";

        const run1 = async () => {
            let res = await b2.services({ command: "blender_stop" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await b2.services({ command: "bgantry_home" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx2.services({ command: "right_home" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx2.services({ command: "go_to_homefr" });
            console.log(`Outer: ${res}\n`);
            check_res(res);
        }

        const run2 = async () => {
            let res = await c2.services({ command: "drain_open" });
            console.log(`Outer: ${res}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);

    }

    const liq_sec = async (liq, section) => {
        liq.section = section;
        let res = await liq.services({ command: "get_Liq_lms" });
        console.log(`Outer: ${res}\n`);
        check_res(res);
    }

    await Promise.all([sec1(), sec2(), liq_sec(l1, "HomingL"), liq_sec(l2, "HomingL"), liq_sec(l4, "HomingL"), liq_sec(l6, "HomingL")]);
}

const liquid_m = async (liq, section) => {
    liq.section = section;
    let res = await liq.services({ command: "stepper_motor_run_volume", speed: "8500", duration: "30000", direction: "0", steps: "50" });
    console.log(`Outer: ${res}\n`);
    check_res(res);
}

const blender_m = async (blender, section) => {
    blender.section = section;
    let res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "80" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "120" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "blender_start" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto_with_steps", speed: "150", given_position: "160", delay: "100", steps: "5" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "100", steps: "5" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "160" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "80" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "160" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "80" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "blender_stop" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_home" });
    console.log(`Outer: ${res}\n`);
    check_res(res);
}

const cleaning_m = async (blender, cleaning, section) => {
    blender.section = section;
    cleaning.section = section;

    const run1 = async () => {
        let res = await blender.services({ command: "set_mode", mode: "1" });
        console.log(`Outer: ${res}\n`);
        check_res(res);

        res = await blender.services({ command: "bgantry_clean" });
        console.log(`Outer: ${res}\n`);
        check_res(res);
    }


    const run2 = async () => {
        let res = await cleaning.services({ command: "drain_close" });
        console.log(`Outer: ${res}\n`);
        check_res(res);

        res = await cleaning.services({ command: "pump_run_timed", "time_ms": "5000" });
        console.log(`Outer: ${res}\n`);
        check_res(res);
    }

    await Promise.all([run1(), run2()]);

    let res = await blender.services({ command: "blender_run_timed", "time_ms": "10000" });
    console.log(`Outer: ${res}\n`);
    check_res(res);

    const run3 = async () => {
        let res = await blender.services({ command: "bgantry_home" });
        console.log(`Outer: ${res}\n`);
        check_res(res);
    }

    const run4 = async () => {
        let res = await cleaning.services({ command: "drain_open" });
        console.log(`Outer: ${res}\n`);
        check_res(res);
    }

    await Promise.all([run3(), run4()]);
}

(async () => {
    await sleep(5000);
    console.log('Start');

    await homing();
    for (; ;) {
        const refx_sys1 = async () => {
            refx1.section = "Section1";
            console.log("Section1 Start");
            let res = await refx1.services({ command: "right_home" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            await Promise.all([liquid_m(l1, "Section1"), liquid_m(l2, "Section1"), liquid_m(l4, "Section1"), liquid_m(l6, "Section1")]);

            res = await refx1.services({ command: "jog_left", speed: "10000", acceleration: "10000" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            await blender_m(b1, "Section1");

            res = await refx1.services({ command: "go_to_homefl" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx1.services({ command: "disable_driver" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx1.services({ command: "get_every_data" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            await cleaning_m(b1, c1, "Section1");

        }

        await refx_sys1();

        const refx_sys2 = async () => {
            refx2.section = "Section2";
            console.log("Section2 Start");
            let res = await refx2.services({ command: "left_home" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            await Promise.all([liquid_m(l1, "Section2"), liquid_m(l2, "Section2"), liquid_m(l4, "Section2"), liquid_m(l6, "Section2")]);

            res = await refx2.services({ command: "jog_right", speed: "10000", acceleration: "10000" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            await blender_m(b2, "Section2");

            res = await refx2.services({ command: "go_to_homefr" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx2.services({ command: "disable_driver" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            res = await refx2.services({ command: "get_every_data" });
            console.log(`Outer: ${res}\n`);
            check_res(res);

            await cleaning_m(b2, c2, "Section2");

        }

        await refx_sys2();
    }
    process.exit(0);
})();