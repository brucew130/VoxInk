class Capture extends AudioWorkletProcessor {
 process([input]){
 if(input[0]){const x=input[0].slice();this.port.postMessage(x,[x.buffer])}
 return true
 }
}
registerProcessor('capture',Capture)
