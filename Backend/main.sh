#!/usr/bin/bash

export RABBITMQ_ORIGIN="amqp://127.0.0.1"
export URIDB_ORIGIN="http://127.0.0.1:2459"
export RSIDB_ORIGIN="http://127.0.0.1:4873"

export JSMODULES=/home/danyalin/Documents/bandresources/Backend/var/modules
export LOGLOCATION=/home/danyalin/Documents/bandresources/Backend/var/log

cd services/

# consider running `start_URIdb.sh`, `start_RSIdb.sh`, and `start_rabbitmq.sh` 
# if they are going to be run on the same host (localhost)
# /usr/bin/bash start_UDIdb.sh &
# /usr/bin/bash start_RSIdb.sh &
# /usr/bin/bash start_rabbitmq.sh &

PORT=3187 node httph/http-handler.js 2>$LOGLOCATION/httph.log &