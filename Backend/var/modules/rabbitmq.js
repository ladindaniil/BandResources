const origin = process.env.RABBITMQ_ORIGIN
const connection = await connect(origin);
const channel = await connection.createChannel();
import { connect } from 'amqplib';

export async function push(queue, binary) {

    await channel.assertQueue(queue, {
        durable: true,
        arguments: {
            'x-queue-type': 'quorum'
        }
    });
    return channel.sendToQueue(queue, binary, {
        persistent: true
    });
}
