const mqtt = require("mqtt");
const fs = require("fs");
const path = require("path");

const BROKER = "mqtt://3.230.164.113";
const PORT = 1883;
const USERNAME = "IEMA@2024";
const PASSWORD = "Pass@IEMA2024";

function saveTopicsToCSV(topic1, topic2) {

    const client = mqtt.connect(BROKER, {
        port: PORT,
        username: USERNAME,
        password: PASSWORD
    });

    const topics = [topic1, topic2];

    const files = {};

    topics.forEach(topic => {

        const filePath = path.join(__dirname, `${topic}.csv`);
        files[topic] = filePath;

        if (!fs.existsSync(filePath)) {

            const header = [
                "timestamp",
                "device_id",
                "temperature_one",
                "temperature_two",
                "vibration_x",
                "vibration_y",
                "vibration_z",
                "magnetic_flux_x",
                "magnetic_flux_y",
                "magnetic_flux_z",
                "microphone_one",
                "microphone_two"
            ].join(",") + "\n";

            fs.writeFileSync(filePath, header);
        }

    });

    client.on("connect", () => {
        console.log("MQTT connected");

        topics.forEach(topic => {
            client.subscribe(topic);
            console.log(`Subscribed to ${topic}`);
        });
    });

    client.on("message", (topic, message) => {

        try {

            const data = JSON.parse(message.toString());
            const timestamp = new Date().toISOString();

            const row = [
                timestamp,
                data.device_id,
                data.temperature_one,
                data.temperature_two,
                data.vibration_x,
                data.vibration_y,
                data.vibration_z,
                data.magnetic_flux_x,
                data.magnetic_flux_y,
                data.magnetic_flux_z,
                data.microphone_one,
                data.microphone_two
            ].join(",") + "\n";

            const filePath = files[topic];

            if (filePath) {
                fs.appendFile(filePath, row, err => {
                    if (err) console.error("CSV write error:", err);
                });
            }

        } catch (err) {
            console.error("Invalid JSON:", err);
        }

    });

}

module.exports = saveTopicsToCSV;