const modules = {
    REFX: {
        set_color: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REFL,LD,CL}",
            wait_time: 5000,
        },
        dd_ref1: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,DD,CL}",
            wait_time: 5000,
        },
        dd_ref2: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,DD,CL}",
            wait_time: 5000,
        },
        getR1IRs: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF1,IR1,",
            wait_time: 1000,
        },
        getR2IRs: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{REF2,IR2,",
            wait_time: 1000,
        },
        home_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,H,",
            wait_time: 20000,
            responses: [
                "{REF1,H,CL}",
                "{REF1,H,ERT}",
                "{REF1,H,ERR}",
                "{REF1,H,ERN}",
            ]
        },
        home_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,H,",
            wait_time: 20000,
            responses: [
                "{REF2,H,CL}",
                "{REF2,H,ERT}",
                "{REF2,H,ERR}",
                "{REF2,H,ERN}",
            ]
        },
        left_home_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,LH,",
            wait_time: 20000,
            responses: [
                "{REF1,LH,CL}",
                "{REF1,LH,ERT}",
                "{REF1,LH,ERR}",
                "{REF1,LH,ERN}",
            ]
        },
        right_home_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,RH,",
            wait_time: 20000,
            responses: [
                "{REF1,RH,CL}",
                "{REF1,RH,ERT}",
                "{REF1,RH,ERL}",
                "{REF1,RH,ERN}",
            ]
        },
        left_home_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,LH,",
            wait_time: 20000,
            responses: [
                "{REF2,LH,CL}",
                "{REF2,LH,ERT}",
                "{REF2,LH,ERR}",
                "{REF2,LH,ERN}",
            ]
        },
        right_home_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,RH,",
            wait_time: 20000,
            responses: [
                "{REF2,RH,CL}",
                "{REF2,RH,ERT}",
                "{REF2,RH,ERL}",
                "{REF2,RH,ERN}",
            ]
        },
        jog_left_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JL,",
            wait_time: 20000,
            responses: [
                "{REF1,JL,CL}",
                "{REF1,JL,ERT}",
                "{REF1,JL,ERR}",
                "{REF1,JL,ERN}",
            ]
        },
        jog_right_ref1: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF1,JR,",
            wait_time: 20000,
            responses: [
                "{REF1,JR,CL}",
                "{REF1,JR,ERT}",
                "{REF1,JR,ERL}",
                "{REF1,JR,ERN}",
            ]
        },
        jog_left_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JL,",
            wait_time: 20000,
            responses: [
                "{REF2,JL,CL}",
                "{REF2,JL,ERT}",
                "{REF2,JL,ERR}",
                "{REF2,JL,ERN}",
            ]
        },
        jog_right_ref2: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{REF2,JR,",
            wait_time: 20000,
            responses: [
                "{REF2,JR,CL}",
                "{REF2,JR,ERT}",
                "{REF2,JR,ERL}",
                "{REF2,JR,ERN}",
            ]
        }
    },
    B1: {
        blender_start: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BLM,STR,",
            wait_time: 5000,
            responses: [
                "{B1,BLM,STR,CL}",
                "{B1,BLM,STR,ER}",
                "{B1,BLM,STR,ERC}",
            ],
            critical_retry_command: {
                "{B1,BLM,STR,ERP}": [
                    { command: "bgantry_home" },
                    { command: "bgantry_goto", position: "85", speed: "150"},
                    { command: "blender_start" },
                ],
                "{B1,BLM,STR,ER}": [
                    { command: "bgantry_home" },
                    { command: "bgantry_goto", position: "85", speed: "150"},
                    { command: "blender_start" },
                ]
            }
        },
        blender_stop: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BLM,STP,",
            wait_time: 5000,
            responses: [
                "{B1,BLM,STP,CL}",
                "{B1,BLM,STP,ER}"
            ]
        },
        set_mode: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,SM,",
            wait_time: 5000,
            responses: [
                "{B1,SM,1}",
                "{B1,SM,0}"
            ]
        },
        blender_run_timed: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BRT,",
            wait_time: 15000,
            responses: [
                "{B1,BRT,CL}",
                "{B1,BRT,ERT}"
            ]
        },
        bgantry_home: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGH,",
            wait_time: 15000,
            responses: [
                "{B1,BGH,CL}",
                "{B1,BGH,ERT}",
                "{B1,BGH,ERD}",
                "{B1,BGH,ERN}"
            ]
        },
        bgantry_clean: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B1,BGC,",
            wait_time: 20000,
            responses: [
                "{B1,BGC,CL}",
                "{B1,BGC,ERT}",
                "{B1,BGC,ERH}",
                "{B1,BGC,ERN}",
            ],
            critical_retry_command: {
                "{B1,BGC,ER}": [
                    { command: "bgantry_home" },
                    { command: "bgantry_clean" },
                ]
            }
        },
        bgantry_goto: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGG,",
            wait_time: 15000,
            responses: [
                "{B1,BGG,CL}",
                "{B1,BGG,ER}"
            ]
        },
        bgantry_goto_with_steps: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B1,BGS,",
            wait_time: 45000,
            responses: [
                "{B1,BGS,CL}",
                "{B1,BGS,ER}"
            ]
        },
        get_enc_val: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B1,ENCV,",
            wait_time: 5000
        },
    },
    B2: {
        blender_start: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BLM,STR,",
            wait_time: 5000,
            responses: [
                "{B2,BLM,STR,CL}",
                "{B2,BLM,STR,ER}",
                "{B2,BLM,STR,ERC}",
            ],
            critical_retry_command: {
                "{B2,BLM,STR,ERP}": [
                    { command: "bgantry_home" },
                    { command: "bgantry_goto", position: "85", speed: "150"},
                    { command: "blender_start" },
                ],
                "{B2,BLM,STR,ER}": [
                    { command: "bgantry_home" },
                    { command: "bgantry_goto", position: "85", speed: "150"},
                    { command: "blender_start" },
                ]
            }
        },
        blender_stop: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BLM,STP,",
            wait_time: 5000,
            responses: [
                "{B2,BLM,STP,CL}",
                "{B2,BLM,STP,ER}"
            ]
        },
        set_mode: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,SM,",
            wait_time: 5000,
            responses: [
                "{B2,SM,1}",
                "{B2,SM,0}"
            ]
        },
        blender_run_timed: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BRT,",
            wait_time: 15000,
            responses: [
                "{B2,BRT,CL}",
                "{B2,BRT,ERT}"
            ]
        },
        bgantry_home: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGH,",
            wait_time: 15000,
            responses: [
                "{B2,BGH,CL}",
                "{B2,BGH,ERT}",
                "{B2,BGH,ERI}",
                "{B2,BGH,ERD}",
                "{B2,BGH,ERN}"
            ]
        },
        bgantry_clean: {
            promise_retry: true,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{B2,BGC,",
            wait_time: 20000,
            responses: [
                "{B2,BGC,CL}",
                "{B2,BGC,ERT}",
                "{B2,BGC,ERH}",
                "{B2,BGC,ERN}",
            ],
            critical_retry_command: {
                "{B2,BGC,ER}": [
                    { command: "bgantry_home" },
                    { command: "bgantry_clean" },
                ]
            }
        },
        bgantry_goto: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGG,",
            wait_time: 15000,
            responses: [
                "{B2,BGG,CL}",
                "{B2,BGG,ER}"
            ]
        },
        bgantry_goto_with_steps: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{B2,BGS,",
            wait_time: 25000,
            responses: [
                "{B2,BGS,CL}",
                "{B2,BGS,ER}"
            ]
        },
        get_enc_val: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{B2,ENCV,",
            wait_time: 5000
        },
    },
    L1: {
        stepper_motor_run_volume: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L1,PL,",
            wait_time: 50000,
            responses: [
                "{L1,PL,CL}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { command: "get_Liq_lms" }
                ],
                "{L1,PL,ER}": [
                    { command: "get_Li_lms" }
                ]
            }
        },
        stepper_motor_run_timed: {
            promise_retry: false,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{L1,F3,",
            responses: [
                "{L1,F3,CL}"
            ],
            wait_time: 45000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "get_Liq_lms" }
                ]
            }
        },
        get_Liq_lms: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L1,LQS,",
            wait_time: 5000,
        },
        get_Li_lms: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L1,LQS,",
            wait_time: 1000,
        },
    },
    L4: {
        stepper_motor_run_volume: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{L4,PL,",
            wait_time: 50000,
            responses: [
                "{L4,PL,CL}"
            ],
            critical_retry_command: {
                "Promise Error": [
                    { command: "get_Liq_lms" }
                ],
                "{L4,PL,ER}": [
                    { command: "get_Li_lms" }
                ]
            }
        },
        stepper_motor_run_timed: {
            promise_retry: false,
            service_retry: true,
            critical_retry: true,
            sw_promise: "{L4,F3,",
            responses: [
                "{L4,F3,CL}"
            ],
            wait_time: 45000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "get_Liq_lms" }
                ]
            }
        },
        get_Liq_lms: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L4,LQS,",
            wait_time: 5000,
        },
        get_Li_lms: {
            promise_retry: false,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{L4,LQS,",
            wait_time: 1000,
        },
    },
    C1: {
        pump_run_timed: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{C1,PUMP,",
            wait_time: 15000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "get_status" }
                ]
            }
        },
        drain_close: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C1,CD,",
            wait_time: 25000,
            responses: [
                "{C1,CD,CL}",
                "{C1,CD,ERT}",
                "{C1,CD,ERU}",
                "{C1,CD,ERN}"
            ]
        },
        drain_open: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C1,OD,",
            wait_time: 15000,
            responses: [
                "{C1,OD,CL}",
                "{C1,OD,ERT}",
                "{C1,OD,ERU}",
                "{C1,OD,ERN}"
            ]
        },
        get_status: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{C1,STT,AC}",
            wait_time: 5000
        }
    },
    C2: {
        pump_run_timed: {
            promise_retry: false,
            service_retry: false,
            critical_retry: true,
            sw_promise: "{C2,PUMP,",
            wait_time: 15000,
            critical_retry_command: {
                "Promise Error": [
                    { command: "get_status" }
                ]
            }
        },
        drain_close: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C2,CD,",
            wait_time: 25000,
            responses: [
                "{C2,CD,CL}",
                "{C2,CD,ERT}",
                "{C2,CD,ERU}",
                "{C2,CD,ERN}"
            ]
        },
        drain_open: {
            promise_retry: true,
            service_retry: true,
            critical_retry: false,
            sw_promise: "{C2,OD,",
            wait_time: 15000,
            responses: [
                "{C2,OD,CL}",
                "{C2,OD,ERT}",
                "{C2,OD,ERU}",
                "{C2,OD,ERN}"
            ]
        },
        get_status: {
            promise_retry: true,
            service_retry: false,
            critical_retry: false,
            sw_promise: "{C2,STT,AC}",
            wait_time: 5000
        }
    }
};

module.exports = modules;