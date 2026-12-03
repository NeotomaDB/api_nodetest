#!/bin/bash
show_help() {
cat <<HELP
Usage: bash runmochabatch.sh [-hdp]

This is intended to be used with the genoatts.sh bash script to assist with testing the API on local and remote servers.

This bash script uses Mocha (and associated packages) to run tests against the API.

Options:
    [none]      run Mocha tests locally and build the reporter in ./public/tests.html
    -h          display this help and exit
    -l          run the tests against the LOCAL DEV server at localhost:3005 (NODE_ENV=development)
    -d          run the tests against the remove development server at api-dev.neotomadb.org
    -p          run the tests against the remove production server at api.neotomadb.org

HELP
}

run_mocha() {
    # Runs every suite under ./test — both the oatts-generated 'v*-test.js' files and the
    # hand-written v1.5/v2.0 suites. Shuffled so ordering bugs surface. The v1.5 endpoints
    # are slow, hence the long timeout in test/.mocharc.yml.
    find ./test -name '*.js' | shuf | xargs mocha --config=test/.mocharc.yml --reporter-options reportDir=public,reportFilename=tests
}

 OPTIND=1
 # Resetting OPTIND is necessary if getopts was used previously in the script.
 # It is a good idea to make OPTIND local if you process options in a function.
 
test=0

# Default target: local production-mode API. Flags below override.
# Must be set BEFORE getopts because getopts skips its loop when no flags are passed.
export APIPATH='http://localhost:3001/'

 while getopts "hdlpa" opt; do
     case $opt in
         h)
             show_help
             exit 0
             ;;
         l)
             export APIPATH='http://localhost:3005/'
             ;;
         d)
             export APIPATH='https://api-dev.neotomadb.org/'
             ;;
         p)
             export APIPATH='https://api.neotomadb.org/'
             ;;
         a)
             export APIPATH='http://neotomaapi-env.eba-wd29jtvf.us-east-2.elasticbeanstalk.com/'
             ;;
         *)
             show_help
             exit 1
             ;;
     esac
 done

# This must stay the last command: its exit status (non-zero when a test fails)
# is the script's, which is what CI looks at.
run_mocha
