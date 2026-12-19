const $=s=>document.querySelector(s)
const projects=[
['pool','Games','Pool Cleaner Simulator','Godot','Steer a robotic skimmer to catch leaves and debris.','I built this Godot prototype to explore how pool shapes change the routes players take to collect the same debris.','Playable build and gameplay clip'],
['rpg','Audio','Divine Decisions','GameMaker Studio','A turn-based 2D RPG built by six students at ASU.','For our senior project, I composed the score, recorded character voices and designed the menu and combat sounds.','Gameplay footage and audio reel'],
['synth','Hardware','Interactive Instrument','Circuit Playground Express','An instrument that turns movement into music and sound into light.','I mapped microphone input to LED color and brightness and used MIDI-to-CV in VCV Rack to control pitch, timbre and filters.','Original demonstration footage',[
['KJZZ interview','https://www.kjzz.org/2023-01-31/content-1837560-heres-musical-instrument-you-can-play-just-moving-your-body'],...['7366873097170914603','7184686947409857834','7180240266484518190'].map((id,i)=>['Demo '+(i+1),'https://www.tiktok.com/@cristianjeffries/video/'+id])]],
['ui','UI/UX','Desata PMS','Claude Design · React · TypeScript','Manage bookings and availability across vacation rentals in one calendar.','I prototyped the calendar in Claude Design and used Claude and Codex to build, review and test it in React. I also prototyped an owner app and wrote the gamification spec.','Interface screenshots and prototype'],
['fish','Games','Chill Fishing','HTML','Sail from the harbor to catch different fish in deeper waters.','I built the game in HTML, with boat upgrades and rare fish to find during storms.',null,[['Play Chill Fishing','https://cristianjeffries.github.io/chill-fishing/']]],
['space','Games','SpaceDorito','PICO-8','A wave-based space shooter for PICO-8.','I built SpaceDorito around PICO-8’s tiny screen. Use the D-pad to move, A to shoot and B to boost. Press Start to pause.',null,[['Play SpaceDorito','https://cristianjeffries.github.io/SpaceDorito/']]]]
projects.unshift(projects.splice(3,1)[0]);const loop=null

// Read the same plain-text fields enforced by the release workflow.
function parsePatchNotes(markdown){
 const blocks=markdown.replace(/\r\n/g,'\n').trim().split(/^## Patch /m).slice(1)
 if(!blocks.length)throw new Error('Missing patch notes')
 return blocks.map(block=>{
  const [heading,summary,...body]=block.trim().split('\n\n')
  const [version,title,date]=heading.split(' — ')
  if(!date||!summary||!body.length||body.length%2)throw new Error('Invalid patch entry')
  const sections=[]
  for(let i=0;i<body.length;i+=2){
   const lines=body[i+1].split('\n')
   if(!body[i].startsWith('### ')||lines.some(line=>!line.startsWith('- ')))throw new Error('Invalid patch section')
   sections.push({name:body[i].slice(4),bullets:lines.map(line=>line.slice(2))})
  }
  return {version,title,date,summary,sections}
 })
}
