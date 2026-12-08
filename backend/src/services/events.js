import {EventEmitter} from 'node:events';
export const appointmentEvents=new EventEmitter();
appointmentEvents.on('appointment:created',data=>console.log('[EVENT] appointment:created',JSON.stringify(data)));
appointmentEvents.on('appointment:cancelled',data=>console.log('[EVENT] appointment:cancelled',JSON.stringify(data)));
