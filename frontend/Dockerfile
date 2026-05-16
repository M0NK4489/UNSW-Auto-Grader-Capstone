FROM node:21
# sets working directory
WORKDIR /app
# copy package.json and package-lock.json to install dependencies
COPY package.json package-lock.json ./

# install the dependencies
# RUN npm install
# copy entire frontend project to the working directory
COPY . .
# expose the port for the frontend
EXPOSE 3000
# start the frontend
CMD ["sh", "-c", "npm install && npm start"]
