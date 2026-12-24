const MODLOCATION = process.env.JSMODULES
const RSIDB_ORIGIN = process.env.RSIDB_ORIGIN
const URIDB_ORIGIN = process.env.URIDB_ORIGIN

const _http = await import("node:http");
const _rabbitmq = await import(MODLOCATION + "/rabbitmq.js");
const _api = await import(MODLOCATION + "/api.js")


const CREATE_RSI_SESSION = RSIDB_ORIGIN + "/activate"
const CREATE_URI_SESSION = URIDB_ORIGIN + "/activate"


async function request_handler(request, response) {

    const { url, method } = request;
    let payload = [];
    let SessionCredits;
    let rsi_request_successful, uri_request_successful, rabbitmq_request_successful;
    let response_payload = {};

    function send_response() {
        if (rsi_request_successful && uri_request_successful && rabbitmq_request_successful) {
            response_payload.credits = SessionCredits;
            response.end(JSON.stringify(response_payload));
        }
        // else {
        //     reset_session();
        // }
    }

    if (method === 'POST') {

        // Warning! Consider an empty POST

        if (url === '/api/v1/easyocr') {

            SessionCredits = _api.CreateSession();
            let string_SessionCredits = JSON.stringify(SessionCredits);

            const uint32_session_id = Buffer.alloc(4);
            uint32_session_id.writeInt32LE(SessionCredits.id, 0);

            rsi_request_successful = await _api.POST(CREATE_RSI_SESSION, string_SessionCredits);
            uri_request_successful = await _api.POST(CREATE_URI_SESSION, string_SessionCredits);

            request
                .on('data', chunk => { payload.push(chunk) })
                .on('end', async () => {
                    payload.push(uint32_session_id);
                    payload = Buffer.concat(payload);
                    rabbitmq_request_successful = await _rabbitmq.push("easyocr_Q", payload);
                    send_response();
                })
        }

        if (url === '/api/v1/upscale') {

            SessionCredits = _api.CreateSession();
            let string_SessionCredits = JSON.stringify(SessionCredits);

            const uint32_session_id = Buffer.alloc(4);
            uint32_session_id.writeInt32LE(SessionCredits.id, 0);

            rsi_request_successful = await _api.POST(CREATE_RSI_SESSION, string_SessionCredits);
            uri_request_successful = await _api.POST(CREATE_URI_SESSION, string_SessionCredits);

            request
                .on('data', chunk => { payload.push(chunk) })
                .on('end', async () => {
                    payload.push(uint32_session_id);
                    payload = Buffer.concat(payload);
                    rabbitmq_request_successful = await _rabbitmq.push("upscale_Q", payload);
                    send_response();
                })
        }
    }
}


function listener(request, response) { }

const server = _http.createServer(request_handler);

server.on('request', listener)
server.listen(process.env.PORT)