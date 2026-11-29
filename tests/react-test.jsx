import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Orbit, Typing, Tab, Stepper, Timeline, Command, Switch, Highlight, Zoom, SpeedDial, Banner, Dither, shapes } from '../react/index.js';

function App() {
  const [tab, setTab] = useState(0);
  return (
    <div style={{ background: '#141413', color: '#faf9f5', padding: 40, display: 'flex', gap: 32, alignItems: 'center' }}>
      <Orbit d={{ shape: 'circle', args: [72] }} viewBox="0 0 72 72" width={72} height={72} color="#d97757" />
      <Typing width={100} height={40} color="#788c5d" />
      <div>
        <div style={{ display: 'flex', gap: 16, fontSize: 14, cursor: 'pointer' }}>
          {['Alpha', 'Beta', 'Gamma'].map((t, i) => (
            <span key={t} onClick={() => setTab(i)} style={{ color: tab === i ? '#faf9f5' : '#b0aea5' }}>{t}</span>
          ))}
        </div>
        <Tab labels={['Alpha', 'Beta', 'Gamma']} color="#6a9bcc" width={180} autoStart={false} id="rtab" />
      </div>
      <Stepper items={['Cart', 'Pay']} color="#d97757" width={160} autoStart={false} />
      <Timeline items={['A', 'B']} color="#788c5d" width={140} autoStart={false} />
      <Command items={['One', 'Two']} color="#6a9bcc" width={140} autoStart={false} />
      <Switch color="#788c5d" autoStart={false} />
      <Highlight color="rgba(217, 119, 87, 0.4)" autoStart={false}><span style={{fontSize:13}}>text</span></Highlight>
      <Zoom autoStart={false} backdropPosition="absolute"><div style={{width:40,height:28,background:'#2c3a4d'}} /></Zoom>
      <SpeedDial actions={['A']} color="#d97757" width={120} height={120} autoStart={false} />
      <Banner title="Heads up" message="Deploy at 5pm." tone="warning" autoStart={false} />
      <Dither width={60} height={44} autoStart={false} />
    </div>
  );
}
createRoot(document.getElementById('root')).render(React.createElement(App));
document.title = 'REACT MOUNTED';
