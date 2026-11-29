export const cameraPoses = {
  overview:[34.4, 19.5, .965, 90, 97, 69],
  glass:[56, 16, 1, 90, 97, 70],
  hinge:[14, 10, 1.1, 90, 97, 65],
  handle:[27, 13, 1.04, 90, 97, 65]
};
export const detailAnchors = {glass:[174,110,83], hinge:[55,164,-2], handle:[146,98,-11]};
export function interpolateCamera(from,to,t) {
  const k=Math.min(1,Math.max(0,t));
  const w=k*k*k*(k*(k*6-15)+10);
  return from.map((v,i)=>v+(to[i]-v)*w);
}
export function projector([yaw,pitch,zoom,cx,cy,cz]) {
  const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
  const s=Math.sin(a),c=Math.cos(a),u=Math.sin(b),v=Math.cos(b);
  return ([x,y,z])=>[224+zoom*(c*(x-cx)+s*(z-cz)),148+zoom*(u*(s*(x-cx)-c*(z-cz))-v*(y-cy))];
}
