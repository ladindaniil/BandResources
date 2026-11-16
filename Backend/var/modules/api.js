
const http = await import("node:http");


const skconfig = {
    method: 'POST',
    agent: new http.Agent({
        keepAlive: true,
        maxSockets: 1,
        maxFreeSockets: 1
    }),
};


export function POST(endpoint, payload) {
    let SUCCESS;

    try {
        const req = http.request(endpoint, skconfig, (res) => {
            res.on('end', () => {
                SUCCESS = res.statusCode == 200;
            });
            req.write(payload);
            req.end();
        });
    }
    catch (e) {
        SUCCESS = false;
        console.error(e);
    }
    console.log(SUCCESS)
    return SUCCESS;
}

master = 0;
token = 218;
export function CreateSession() {
    master++;
    Session = {

        "id": master,
        "token": token

    };
    return Session;

}
export function BuildSFFFrame(Session) {

    // Session Fill Form
    // Represents JSON with params notifying RSI and UDI
    // to apply new session

    id = Session["id"];
    token = Session["token"];
    SSR = {id,token};
}
