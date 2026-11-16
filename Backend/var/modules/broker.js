const origin = process.env.RABBITMQ_ORIGIN
const connection = await connect(origin);
const channel = await connection.createChannel();
import { connect } from 'amqplib';

export default async function push(queue,message){

    await channel.assertQueue(queue, {
    durable: true,
    arguments: {
        'x-queue-type': 'quorum'
    }
    });
    channel.sendToQueue(queue, Buffer.from(message), {
    persistent: true
    });
}
