const express = require('express');
const WebSocket = require("ws");
const app = express();
const { waitForMessageWS, wss } = require("../websocket/web_socket_server");
const SerialPortHandler = require('../SerialStructure/serial_and_middlewareCommunication');

const wswriteData = (data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(data);
        }
    });
}
const sleep = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

const refx = new SerialPortHandler('REFX', 115200, 'MiddleWare', wswriteData); // Replace with your port
const l1 = new SerialPortHandler('L1', 115200, "MiddleWare", wswriteData); // Replace with your port
const l2 = new SerialPortHandler('L2', 115200, "MiddleWare", wswriteData); // Replace with your port
const l3 = new SerialPortHandler('L3', 115200, "MiddleWare", wswriteData); // Replace with your port
const l4 = new SerialPortHandler('L4', 115200, "MiddleWare", wswriteData); // Replace with your port
const l5 = new SerialPortHandler('L5', 115200, "MiddleWare", wswriteData); // Replace with your port
const l6 = new SerialPortHandler('L6', 115200, "MiddleWare", wswriteData); // Replace with your port
const bg1 = new SerialPortHandler('B1', 115200, "MiddleWare", wswriteData); // Replace with your port
const bg2 = new SerialPortHandler('B2', 115200, "MiddleWare", wswriteData); // Replace with your port
const bc1 = new SerialPortHandler('C1', 115200, "MiddleWare", wswriteData); // Replace with your port
const bc2 = new SerialPortHandler('C2', 115200, "MiddleWare", wswriteData); // Replace with your port

app.get('/:module', async (req, res) => {
    const port = req.params.module;
    const data = JSON.stringify(req.query);
    let response = '';
    switch (port) {
        case 'LED':
            let data2 = { mod: "REFL", ...req.query };
            response = await refx.writeData(JSON.stringify(data2));
            break;
        case 'REF1':
            let data3 = { mod: "REF1", ...req.query };
            response = await refx.writeData(JSON.stringify(data3));
            break;
        case 'REF2':
            let data4 = { mod: "REF2", ...req.query };
            response = await refx.writeData(JSON.stringify(data4));
            break;
        case 'L1':
            response = await l1.writeData(data);
            break;
        case 'L2':
            response = await l2.writeData(data);
            break;
        case 'L3':
            response = await l3.writeData(data);
            break;
        case 'L4':
            response = await l4.writeData(data);
            break;
        case 'L5':
            response = await l5.writeData(data);
            break;
        case 'L6':
            response = await l6.writeData(data);
            break;
        case 'B1':
            response = await bg1.writeData(data);
            break;
        case 'B2':
            response = await bg2.writeData(data);
            break;
        case 'C1':
            response = await bc1.writeData(data);
            break;
        case 'C2':
            response = await bc2.writeData(data);
            break;
        default:
            response = 'Invalid port';
            break;
    }
    res.sendStatus(200);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});