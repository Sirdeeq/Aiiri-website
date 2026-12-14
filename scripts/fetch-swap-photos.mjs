import fs from 'node:fs';
import path from 'node:path';

const tmp = path.resolve('../.tmp-imgs');
fs.mkdirSync(tmp, { recursive: true });

const jobs = [
  ['us-1531482615713', 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=70'],
  ['us-1573496359142', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=70'],
  ['us-1529156069898', 'https://images.unsplash.com/photo-1529156069898-2b336cb81ce5?auto=format&fit=crop&w=900&q=70'],
  ['us-1551836022', 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=900&q=70'],
  ['us-1573164713714', 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&w=900&q=70'],
  ['us-1517245386807', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=70'],
  ['us-1543269865', 'https://images.unsplash.com/photo-1543269865-cbf97b3c5115?auto=format&fit=crop&w=900&q=70'],
  ['us-1552664730', 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=70'],
  ['us-1522202176988', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=70'],
  ['us-1600880292203', 'https://images.unsplash.com/photo-1600880292203-98058b5db4ad?auto=format&fit=crop&w=900&q=70'],
  ['us-1494412574643', 'https://images.unsplash.com/photo-1494412574643-ff11af0c3c5d?auto=format&fit=crop&w=900&q=70'],
  ['us-1578916171728', 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=900&q=70'],
  ['us-1610341638147', 'https://images.unsplash.com/photo-1610341638147-ea4a9eac2894?auto=format&fit=crop&w=900&q=70'],
  ['us-1595246140625', 'https://images.unsplash.com/photo-1595246140625-1a3b0e2c8e1f?auto=format&fit=crop&w=900&q=70'],
  ['us-1509391366360', 'https://images.unsplash.com/photo-1509391366360-7fc276ae62d8?auto=format&fit=crop&w=900&q=70'],
  ['us-1508514177221', 'https://images.unsplash.com/photo-1508514177221-c775344d71c0?auto=format&fit=crop&w=900&q=70'],
  ['us-1530836369250', 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=900&q=70'],
  ['us-1625246171060', 'https://images.unsplash.com/photo-1625246171060-270ab04d2d2f?auto=format&fit=crop&w=900&q=70'],
  ['us-1464226184884', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=70'],
  ['us-1591857177580', 'https://images.unsplash.com/photo-1591857177580-dc82b9c4b207?auto=format&fit=crop&w=900&q=70'],
  ['us-1416879595882', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=70'],
  ['us-1540575467063', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=70'],
  ['us-1475724017904', 'https://images.unsplash.com/photo-1475724017904-b712052c192a?auto=format&fit=crop&w=900&q=70'],
  ['px-2132250', 'https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-1595104', 'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-414837', 'https://images.pexels.com/photos/414837/pexels-photo-414837.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-1112080', 'https://images.pexels.com/photos/1112080/pexels-photo-1112080.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-4391470', 'https://images.pexels.com/photos/4391470/pexels-photo-4391470.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-4483610', 'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-6169668', 'https://images.pexels.com/photos/6169668/pexels-photo-6169668.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-2228553', 'https://images.pexels.com/photos/2228553/pexels-photo-2228553.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-1300972', 'https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-2286772', 'https://images.pexels.com/photos/2286772/pexels-photo-2286772.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-533982', 'https://images.pexels.com/photos/533982/pexels-photo-533982.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-3184292', 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-3184338', 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-1181406', 'https://images.pexels.com/photos/1181406/pexels-photo-1181406.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-1181396', 'https://images.pexels.com/photos/1181396/pexels-photo-1181396.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-3184418', 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=900'],
  ['px-3184465', 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=900'],
];

for (const [name, url] of jobs) {
  try {
    const resp = await fetch(url);
    const buf = Buffer.from(await resp.arrayBuffer());
    const ok = resp.status === 200 && buf.length > 8000 && buf[0] === 0xff;
    if (ok) fs.writeFileSync(path.join(tmp, `${name}.jpg`), buf);
    console.log(name, resp.status, buf.length, ok ? 'ok' : 'skip');
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}
