// Height in metres above the courtyard paving. The central walkway starts
// with a wide flight, a landing, and a second, narrower flight of steps.
export function c1Floor(x,z){
  const q=-222-z;
  if(q < -12.34 || q > 19.98 || Math.abs(x-11) > (q>13.24 ? 12.8 : 7.2))return 0;
  if(q<-9)return 1.66*(q+12.34)/3.34;
  if(q<11.52)return 1.66;
  if(q<13.24)return 1.66-.737*(q-11.52)/1.72;
  if(q<17.86)return .923;
  return .923*(19.98-q)/2.12;
}
