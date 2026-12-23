const _http = await import("node:http");


const skconfig = {
    method: 'POST',
    agent: new _http.Agent({
        keepAlive: true,
        maxSockets: 1,
        maxFreeSockets: 1
    }),
};


export function POST(endpoint, payload) {
  return new Promise((resolve, reject) => {
    const req = _http.request(endpoint, skconfig, (res) => {

      res.on('data', () => {});

      res.on('end', () => {
        resolve(res.statusCode == 200);
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}


let master = 0;
let token = 65535;
export function CreateSession() {
    master++;
    const SessionCredits = {

        "id": master,
        "token": token

    };
    return SessionCredits;

}
