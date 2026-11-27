export const habits={
 wifi:{label:'On unfamiliar Wi-Fi, I usually',options:[['unknown','prefer not to say'],['verify','check the network name with the venue'],['join','join the one that looks right'],['avoid','use my own connection instead']],responses:{
 unknown:'I cannot see which hotspot you joined or how you chose it. A familiar network name alone is not evidence that its operator is the venue.',
 verify:'You check the network with the venue. That makes a lookalike name less useful to me, though it does not certify the network or every site you visit.',
 join:'Then a convincing network name might be enough to get you connected. I would not need to break HTTPS to put a fake login page in front of you. Confirm the network with the venue, and do not install a profile or ignore a certificate warning just to get online.',
 avoid:'You avoid the unfamiliar hotspot. That removes this particular network from the route, not phishing or every other risk. Keep checking the site address before you sign in.'}},
 charging:{label:'When my battery is low in public, I use',options:[['unknown','prefer not to say'],['own','my own wall charger or power bank'],['port','a shared USB port or attached cable'],['blocked','a trusted charge-only cable or data blocker']],responses:{
 unknown:'A page cannot inspect the cable in your hand. USB can carry power and data. Your own wall charger or power bank avoids trusting a shared USB data connection.',
 own:'You bring the power source. That avoids relying on a public USB data connection. It is a practical boundary, not proof that the phone has never been compromised.',
 port:'Then you are trusting hardware you do not control. That does not mean it has stolen anything. Prefer your own wall charger or power bank, keep the phone updated and decline unexpected requests to trust a computer or transfer data.',
 blocked:'You separate charging from data with an accessory you trust. That reduces this path; it is not a guarantee against every malicious accessory or electrical fault. Keep the phone updated and decline unexpected trust requests.'}},
 usb:{label:'If I find an unfamiliar USB drive, I',options:[['unknown','prefer not to say'],['connect','plug it in to find its owner'],['avoid','leave it disconnected and hand it to staff or IT']],responses:{
 unknown:'I cannot see what you have plugged in before. The useful boundary is simple: do not connect an unfamiliar drive or accessory to your own device to investigate it.',
 connect:'Curiosity gives an attacker an opening. An unfamiliar device can carry malicious files or behave as something other than storage. Do not plug it into your own computer to identify its owner. Hand it to staff or IT instead.',
 avoid:'You leave the device disconnected. That denies this attempt a place to start. Staff or IT can handle it under their own procedures; you do not need to test it yourself.'}},
 message:{label:'When a message says my account will be locked, I usually',options:[['unknown','prefer not to say'],['click','tap the link and sort it out'],['route','open the app or type the address myself'],['ignore','ignore it unless I was expecting something']],responses:{
 unknown:'I cannot see what you do with a message like that. The safe habit is small: the message does not get to choose where you go next.',
 click:'Then the deadline did its job. I did not break anything; I borrowed your hurry. Next time open the app or type the address yourself, and treat a countdown as a reason to slow down.',
 route:'That takes the link out of my hands. The page I built never gets a visit. It is not a guarantee against everything, but it beats the trick this message depends on.',
 ignore:'Fair, until the one you were expecting. An order, a delivery, a bank alert are what I would imitate. Checking in the app costs you thirty seconds either way.'}}
};
export function habitResponse(kind,value){const h=Object.hasOwn(habits,kind)?habits[kind]:null;return h?(Object.hasOwn(h.responses,value)?h.responses[value]:h.responses.unknown):null}
