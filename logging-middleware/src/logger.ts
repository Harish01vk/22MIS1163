import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const AUTH_URL = "http://4.224.186.213/evaluation-service/auth";
const LOG_URL = "http://4.224.186.213/evaluation-service/logs";

let authToken = "";

async function getAuthToken() {
    try {
        const response = await axios.post(AUTH_URL, {
            email: process.env.EMAIL,
            name: process.env.NAME,
            rollNo: process.env.ROLL_NO,
            accessCode: process.env.ACCESS_CODE,
            clientID: process.env.CLIENT_ID,   
            clientSecret: process.env.CLIENT_SECRET
        },
        {
            timeout: 30000
        }
        );
        console.log("AUTH RESPONSE:");
        console.log(response.data);
        authToken = response.data.access_token || response.data.accessToken || response.data.token;

        return authToken;

    } catch (error: any) {
        console.log(error.response?.data || error.message);
        throw new Error("Authentication failed");
    }
}

export async function Log(
    stack: string,
    level: string,
    packageName: string,
    message: string
    
) {
    try {
        if (!authToken) {
            await getAuthToken();
        }
        const response = await axios.post(LOG_URL, {
            stack,
            level,
            package: packageName,
            message
        }, {
            headers: {
                Authorization: `Bearer ${authToken}`,
                "Content-Type": "application/json"
            }
        });

        return response.data;
    } catch (error: any) {
        console.log("LOG ERROR:");
        console.log(error.response?.data || error.message);
        return null;
      
    }
}
