import fs from 'node:fs';
import path from 'node:path';

const tmp = path.resolve('../.tmp-imgs');
fs.mkdirSync(tmp, { recursive: true });

const jobs = [
  ['px-8111086', 'https://images.pexels.com/photos/8111086/pexels-photo-8111086.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-3962285', 'https://images.pexels.com/photos/3962285/pexels-photo-3962285.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-4246120', 'https://images.pexels.com/photos/4246120/pexels-photo-4246120.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-5768155', 'https://images.pexels.com/photos/5768155/pexels-photo-5768155.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1656663', 'https://images.pexels.com/photos/1656663/pexels-photo-1656663.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1435904', 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-533280', 'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-209439', 'https://images.pexels.com/photos/209439/pexels-photo-209439.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-236705', 'https://images.pexels.com/photos/236705/pexels-photo-236705.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1084542', 'https://images.pexels.com/photos/1084542/pexels-photo-1084542.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-2255935', 'https://images.pexels.com/photos/2255935/pexels-photo-2255935.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-2886937', 'https://images.pexels.com/photos/2886937/pexels-photo-2886937.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-356036', 'https://images.pexels.com/photos/356036/pexels-photo-356036.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1595108', 'https://images.pexels.com/photos/1595108/pexels-photo-1595108.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1483880', 'https://images.pexels.com/photos/1483880/pexels-photo-1483880.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-247599', 'https://images.pexels.com/photos/247599/pexels-photo-247599.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1181686', 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1181519', 'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1181690', 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-2182970', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-2379004', 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-2379005', 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-3760263', 'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-3785079', 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1181395', 'https://images.pexels.com/photos/1181395/pexels-photo-1181395.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-3184398', 'https://images.pexels.com/photos/3184398/pexels-photo-3184398.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-1181424', 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-5905709', 'https://images.pexels.com/photos/5905709/pexels-photo-5905709.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['px-5905445', 'https://images.pexels.com/photos/5905445/pexels-photo-5905445.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['us-1516253593875', 'https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?auto=format&fit=crop&w=1200&q=80'],
];

for (const [name, url] of jobs) {
  try {
    const resp = await fetch(url);
    const buf = Buffer.from(await resp.arrayBuffer());
    const ok = resp.status === 200 && buf.length > 12000 && buf[0] === 0xff;
    if (ok) fs.writeFileSync(path.join(tmp, `${name}.jpg`), buf);
    console.log(name, resp.status, buf.length, ok ? 'ok' : 'skip');
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}
