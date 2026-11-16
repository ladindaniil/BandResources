const MODLOCATION = process.env.JSMODULES
const origin = process.env.RSIDB_ORIGIN

const http = await import("node:http");
// const { push } = await import(MODLOCATION + "/broker.js");
const init = await import(MODLOCATION + "/init.js")


const RSI_SET_SSR_API_ENDPOINT = origin + "/assignstate"



let session_pointer = 1000000;
function create_session() {
    session_pointer += 1;
    return session_pointer;
}

async function request_handler(request, response) {

    const { headers, url, method } = request;
    let body = [];
    let session_id;
    if (method === 'POST') {

        // Warning! Consider an empty POST

        if (url === '/api/v1/easyocr') {


            session_id = create_session();
            const buf = Buffer.alloc(4);
            buf.writeInt32BE(session_id, 0);
            let SSR = JSON.stringify({[session_id]: 0})

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', () => {
                    body.push(buf);
                    body = Buffer.concat(body);
                    // let rmq_req = push("easyocr_Q", body);

                })
            const rsi_success_state = await init.POST(RSI_SET_SSR_API_ENDPOINT, SSR);

        }

        if (url === '/api/v1/upscale') {

            session_id = create_session();
            const buf = Buffer.alloc(4);
            buf.writeInt32BE(session_id, 0);
            let SSR = JSON.stringify({[session_id]: 0})

            const rsi_success_state = await init.POST(RSI_SET_SSR_API_ENDPOINT, SSR);

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', () => {
                    body.push(buf);
                    body = Buffer.concat(body);
                    let rmq_req = push("upscale_Q", body);

                })

        }

        //GO TO DB
        //GO TO BROKER
        // let rmq_req = await push("easyocr_Q",JSON.stringify(message));
        // console.log(rmq_req);

    }


    const responseBody = { session_id };

    response.write(JSON.stringify(responseBody));
    response.end("\n");


}


function listener(request, response) { }

const server = http.createServer(request_handler);

server.on('request', listener)
server.listen(process.env.PORT)