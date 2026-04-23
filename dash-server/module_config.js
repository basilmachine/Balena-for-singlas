const modules = {
  led: {
    label: "LED",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/LED?command=set_color&station=1&color=1",
    ws_msg: "{REFL,LD,CL}",
    fns: [
      {
        label: "Set Color",
        url: "http://localhost:3001/LED?command=set_color&station=1&color=1",
      }
    ]
  },
  refx1: {
    label: "Refx1",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "",
    ws_msg: "",
    fns: [
      {
        label: "Right Home",
        url: "http://localhost:3001/REF1?command=right_home_ref1&sp=1000",
      },
      {
        label: "Left Home",
        url: "http://localhost:3001/REF1?command=left_home_ref1&sp=1000",
      },
      {
        label: "Jog Right",
        url: "http://localhost:3001/REF1?command=jog_right_ref1&sp=2000",
      },
      {
        label: "Jog Left",
        url: "http://localhost:3001/REF1?command=jog_left_ref1&sp=2000",
      },
      {
        label: "Home",
        url: "http://localhost:3001/REF1?command=home_ref1",
      },
      {
        label: "Get LMSL",
        url: "http://localhost:3001/REF1?command=getR1LMLs",
      },
      {
        label: "Get LMSR",
        url: "http://localhost:3001/REF1?command=getR1LMRs",
      },
      {
        label: "Get IR",
        url: "http://localhost:3001/REF1?command=getR1IRs",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/REF1?command=dd_ref1",
      }
    ],
  },
  refx2: {
    label: "Refx2",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "",
    ws_msg: "",
    fns: [
      {
        label: "Right Home",
        url: "http://localhost:3001/REF2?command=right_home_ref2&sp=1000",
      },
      {
        label: "Left Home",
        url: "http://localhost:3001/REF2?command=left_home_ref2&sp=1000",
      },
      {
        label: "Jog Right",
        url: "http://localhost:3001/REF2?command=jog_right_ref2&sp=2000",
      },
      {
        label: "Jog Left",
        url: "http://localhost:3001/REF2?command=jog_left_ref2&sp=2000",
      },
      {
        label: "Home",
        url: "http://localhost:3001/REF2?command=home_ref2",
      },
      {
        label: "Get LMSL",
        url: "http://localhost:3001/REF2?command=getR2LMLs",
      },
      {
        label: "Get LMSR",
        url: "http://localhost:3001/REF2?command=getR1LMRs",
      },
      {
        label: "Get IR",
        url: "http://localhost:3001/REF2?command=getR2IRs",
      },
      {
        label: "Disable Driver",
        url: "http://localhost:3001/REF2?command=dd_ref2",
      }
    ],
  },
  l1: {
    label: "Liquid 1",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/L1?command=get_Liq_lms",
    ws_msg: "{L1,LQS,",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/L1?command=stepper_motor_start&speed=6000&direction=0",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/L1?command=stepper_motor_stop",
      },
      {
        label: "Run Steps",
        url: "http://localhost:3001/L1?command=stepper_motor_run_timed&speed=6000&direction=0&duration=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/L1?command=stepper_motor_run_volume&speed=6000&direction=0&duration=8000&steps=1",
      },
      {
        label: "Liquid LMS",
        url: "http://localhost:3001/L1?command=get_Liq_lms",
      },
      {
        label: "Reset",
        url: "http://localhost:3001/L1?command=soft_reset",
      },
    ],
  },
  l2: {
    label: "Liquid 2",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/L2?command=get_Liq_lms",
    ws_msg: "{L2,LQS,",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/L2?command=stepper_motor_start&speed=6000&direction=0",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/L2?command=stepper_motor_stop",
      },
      {
        label: "Run Steps",
        url: "http://localhost:3001/L2?command=stepper_motor_run_timed&speed=6000&direction=0&duration=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/L2?command=stepper_motor_run_volume&speed=6000&direction=0&duration=8000&steps=1",
      },
      {
        label: "Liquid LMS",
        url: "http://localhost:3001/L2?command=get_Liq_lms",
      },
      {
        label: "Reset",
        url: "http://localhost:3001/L2?command=soft_reset",
      },
    ],
  },
  l3: {
    label: "Liquid 3",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/L3?command=get_Liq_lms",
    ws_msg: "{L4,LQS,",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/L3?command=stepper_motor_start&speed=6000&direction=0",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/L3?command=stepper_motor_stop",
      },
      {
        label: "Run Steps",
        url: "http://localhost:3001/L3?command=stepper_motor_run_timed&speed=6000&direction=0&duration=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/L3?command=stepper_motor_run_volume&speed=6000&direction=0&duration=8000&steps=1",
      },
      {
        label: "Liquid LMS",
        url: "http://localhost:3001/L3?command=get_Liq_lms",
      },
      {
        label: "Reset",
        url: "http://localhost:3001/L3?command=soft_reset",
      },
    ],
  },
  l4: {
    label: "Liquid 4",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/L4?command=get_Liq_lms",
    ws_msg: "{L4,LQS,",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/L4?command=stepper_motor_start&speed=6000&direction=0",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/L4?command=stepper_motor_stop",
      },
      {
        label: "Run Steps",
        url: "http://localhost:3001/L4?command=stepper_motor_run_timed&speed=6000&direction=0&duration=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/L4?command=stepper_motor_run_volume&speed=6000&direction=0&duration=8000&steps=1",
      },
      {
        label: "Liquid LMS",
        url: "http://localhost:3001/L4?command=get_Liq_lms",
      },
      {
        label: "Reset",
        url: "http://localhost:3001/L4?command=soft_reset",
      },
    ],
  },
  l5: {
    label: "Liquid 5",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/L5?command=get_Liq_lms",
    ws_msg: "{L4,LQS,",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/L5?command=stepper_motor_start&speed=6000&direction=0",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/L5?command=stepper_motor_stop",
      },
      {
        label: "Run Steps",
        url: "http://localhost:3001/L5?command=stepper_motor_run_timed&speed=6000&direction=0&duration=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/L5?command=stepper_motor_run_volume&speed=6000&direction=0&duration=8000&steps=1",
      },
      {
        label: "Liquid LMS",
        url: "http://localhost:3001/L5?command=get_Liq_lms",
      },
      {
        label: "Reset",
        url: "http://localhost:3001/L5?command=soft_reset",
      },
    ],
  },
  l6: {
    label: "Liquid 6",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/L6?command=get_Liq_lms",
    ws_msg: "{L6,LQS,",
    fns: [
      {
        label: "Start",
        url: "http://localhost:3001/L6?command=stepper_motor_start&speed=4000&direction=0",
      },
      {
        label: "Stop",
        url: "http://localhost:3001/L6?command=stepper_motor_stop",
      },
      {
        label: "Run Steps",
        url: "http://localhost:3001/L6?command=stepper_motor_run_timed&speed=4000&direction=0&duration=8000",
      },
      {
        label: "Run Volume",
        url: "http://localhost:3001/L6?command=stepper_motor_run_volume&speed=6000&direction=0&duration=8000&steps=1",
      },
      {
        label: "Liquid LMS",
        url: "http://localhost:3001/L6?command=get_Liq_lms",
      },
      {
        label: "Reset",
        url: "http://localhost:3001/L6?command=soft_reset",
      },
    ],
  },
  blender1: {
    label: "Blender1",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/B1?command=get_lmsHome_state",
    ws_msg: "{B1,LMSH,",
    fns: [
      {
        label: "Emergency stop",
        url: "http://localhost:3001/B1?command=emergency_stop",
      },
      {
        label: "Blender Home",
        url: "http://localhost:3001/B1?command=bgantry_home",
      },
      {
        label: "Blender Start",
        url: "http://localhost:3001/B1?command=blender_start",
      },
      {
        label: "Blender Stop",
        url: "http://localhost:3001/B1?command=blender_stop",
      },
      {
        label: "Blender Run Timed",
        url: "http://localhost:3001/B1?command=blender_run_timed&time_ms=5000",
      },
      {
        label: "BGantry Jog Up",
        url: "http://localhost:3001/B1?command=bgantry_jog_up&speed=200",
      },
      {
        label: "BGantry Jog Down",
        url: "http://localhost:3001/B1?command=bgantry_jog_down&speed=150",
      },
      {
        label: "BGantry Go To With Steps",
        url: "http://localhost:3001/B1?command=bgantry_goto_with_steps&given_position=0&speed=150&delay=500&steps=1",
      },
      {
        label: "BGantry Go To",
        url: "http://localhost:3001/B1?command=bgantry_goto&given_position=120&speed=150",
      },
      {
        label: "BGantry Home",
        url: "http://localhost:3001/B1?command=bgantry_home",
      },
      {
        label: "BGantry Clean",
        url: "http://localhost:3001/B1?command=bgantry_clean",
      },
      {
        label: "Get LMS Home State",
        url: "http://localhost:3001/B1?command=get_lmsHome_state",
      },
      {
        label: "Get LMS Clean State",
        url: "http://localhost:3001/B1?command=get_lmsclean_state",
      },
      {
        label: "Get IR State",
        url: "http://localhost:3001/B1?command=get_Ir_state",
      },
      {
        label: "Set Mode",
        url: "http://localhost:3001/B1?command=set_mode&mode=0",
      },
      {
        label: "Get Enc Val",
        url: "http://localhost:3001/B1?command=get_enc_val",
      },
    ],
  },
  blender2: {
    label: "Blender2",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/B2?command=get_lmsHome_state",
    ws_msg: "{B2,LMSH,",
    fns: [
      {
        label: "Emergency stop",
        url: "http://localhost:3001/B2?command=emergency_stop",
      },
      {
        label: "Blender Home",
        url: "http://localhost:3001/B2?command=bgantry_home",
      },
      {
        label: "Blender Start",
        url: "http://localhost:3001/B2?command=blender_start",
      },
      {
        label: "Blender Stop",
        url: "http://localhost:3001/B2?command=blender_stop",
      },
      {
        label: "Blender Run Timed",
        url: "http://localhost:3001/B2?command=blender_run_timed&time_ms=5000",
      },
      {
        label: "BGantry Jog Up",
        url: "http://localhost:3001/B2?command=bgantry_jog_up&speed=200",
      },
      {
        label: "BGantry Jog Down",
        url: "http://localhost:3001/B2?command=bgantry_jog_down&speed=150",
      },
      {
        label: "BGantry Go To With Steps",
        url: "http://localhost:3001/B2?command=bgantry_goto_with_steps&given_position=0&speed=150&delay=500&steps=1",
      },
      {
        label: "BGantry Go To",
        url: "http://localhost:3001/B2?command=bgantry_goto&given_position=120&speed=150",
      },
      {
        label: "BGantry Home",
        url: "http://localhost:3001/B2?command=bgantry_home",
      },
      {
        label: "BGantry Clean",
        url: "http://localhost:3001/B2?command=bgantry_clean",
      },
      {
        label: "Get LMS Home State",
        url: "http://localhost:3001/B2?command=get_lmsHome_state",
      },
      {
        label: "Get LMS Clean State",
        url: "http://localhost:3001/B2?command=get_lmsclean_state",
      },
      {
        label: "Get IR State",
        url: "http://localhost:3001/B2?command=get_Ir_state",
      },
      {
        label: "Set Mode",
        url: "http://localhost:3001/B2?command=set_mode&mode=0",
      },
      {
        label: "Get Enc Val",
        url: "http://localhost:3001/B2?command=get_enc_val",
      },
    ],
  },
  cleaning_module1: {
    label: "Cleaning Module1",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/C1?command=get_status",
    ws_msg: "{C1,STT,AC}",
    fns: [
      {
        label: "Emergency stop",
        url: "http://localhost:3001/C1?command=emergency_stop",
      },
      {
        label: "Pump Run Time",
        url: "http://localhost:3001/C1?command=pump_run_timed&time_ms=500",
      },
      {
        label: "Open Drain",
        url: "http://localhost:3001/C1?command=drain_open",
      },
      {
        label: "Close Drain",
        url: "http://localhost:3001/C1?command=drain_close",
      }
    ],
  },
  cleaning_module2: {
    label: "Cleaning Module2",
    ws_url: "ws://localhost:3003/ws",
    ping_url: "http://localhost:3001/C2?command=get_status",
    ws_msg: "{C2,STT,AC}",
    fns: [
      {
        label: "Emergency stop",
        url: "http://localhost:3001/C2?command=emergency_stop",
      },
      {
        label: "Pump Run Time",
        url: "http://localhost:3001/C2?command=pump_run_timed&time_ms=500",
      },
      {
        label: "Open Drain",
        url: "http://localhost:3001/C2?command=drain_open",
      },
      {
        label: "Close Drain",
        url: "http://localhost:3001/C2?command=drain_close",
      }
    ],
  }
};

module.exports = { modules };
