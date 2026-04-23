FROM node:18

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

RUN apt-get update && apt-get upgrade -y && \
    apt-get install -y nano jq curl net-tools udev moreutils screen adb zip usbutils android-sdk-platform-tools-common && \
    rm -rf /var/lib/apt/lists/*

# copy rules as root
COPY 99-usb-multiple-devices.rules 51-android.rules /etc/udev/rules.d/

COPY . .
RUN chmod +x ./adbwatch.sh ./start.sh

ENTRYPOINT ["bash","./start.sh"]
