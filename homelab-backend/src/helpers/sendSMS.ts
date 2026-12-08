import axios from 'axios';
import config from '../config';

export default async function sendSMS(numbers: any, message: any) {
  // sms send by bulkSMSBD
  try {
    // Construct the URL for the BulkSMSBD API
    const url = `http://bulksmsbd.net/api/smsapi`;
    const params = {
      api_key: config.bulkSmsBD.apikey,
      type: 'text',
      number: numbers,
      senderid: config.bulkSmsBD.senderid,
      message: message,
    };

    // Make the GET request to the API
    const response = await axios.get(url, { params });
    if (response.data) {
      if (response.data.error_message) {
        throw new Error(response.data.message);
      }
    }
  } catch (error) {
    throw new Error('SMS not sent');
  }
}
