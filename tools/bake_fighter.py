#!/usr/bin/env python3
"""Clips -> upscaled, trimmed, foot-anchored frames on big pages. python3 tools/bake_fighter.py nox|kries"""
import sys; sys.path.insert(0,'/home/claude/esr')
import numpy as np, cv2, json, os
from fast import up
os.chdir(os.path.dirname(__file__)+'/..'); O='public/art/'
PPU=7.4; NAT={768:5.28,1024:4.815,1536:9.94}; FOOT={768:674,1024:967,1536:1511}
# clip: (sheet, frames, x anchor, y anchor). x: cell | feet | mid | clip   y: ground | body
NOX={
 'idle':('guard',range(4,50,4),'cell','ground'),
 'walk':('swalk',range(14,41,2),'cell','ground'),
 'run':('srun',range(21,33),'clip','ground'),
 'roll':('roll',range(20,43,2),'mid','ground'),
 'squat':('jump',[12,15],'cell','ground'),
 'rise':('jump',[20,21],'mid','body'),
 'apex':('jump',[24,30,36],'mid','body'),
 'down':('jump',[42],'mid','body'),
 'land':('jump',[45,49],'mid','ground'),
 'block':('block',[18,20,28],'cell','ground'),
 'hurt':('hurt',[18,22,26,32,38],'cell','ground'),
 'fly':('knock',[20,23,26,29],'mid','body'),
 'drop':('knock',[31,33,35],'mid','body'),
 'thud':('knock',[37,39,41,44],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[32,36,40,42,44,46,48],'mid','body'),
 'getup':('getup',[7,9,10,12,14,16,18,20,21,23,26],'blend','ground'),
 'slash1':('triple',[7,8,9,10,11,12,13],'feet','ground'),
 'slash2':('triple',[15,17,18,19,20,21,22],'feet','ground'),
 'slash3':('triple',[24,25,26,27,28,29,30,32,33,34,35],'feet','ground'),
 'quick':('quick',[3,4,5,6,7,8,9,10,12,14,16,18],'feet','ground'),
 'air':('airs',[20,26,28,29,30,31],'mid','body'),
 'cyclone':('cyclone',[6,10,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,33,37,40],'cell','ground'),
 'rising':('rising',[4,6,8,10,11,12,13,14,15,16,18,21],'cell','body'),
 'wave':('wave',[18,22,28,34,36,37,38,39,40,42,47],'feet','ground'),
 'lunge':('lunge',[17,21,24,25,26,27,28,30,33,37],'feet','ground'),
}
KRIES={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',range(10,50,3),'cell','ground'),
 'run':('run',range(32,46),'clip','ground'),
 'roll':('roll',[12,13,14,16,20,24,28,31,34],'cell','ground'),
 'squat':('jump',[4,8],'cell','ground'),
 'rise':('jump',[12,14],'mid','body'),
 'apex':('jump',[18,22,26],'mid','body'),
 'down':('jump',[29],'mid','body'),
 'land':('jump',[36,41],'mid','ground'),
 'block':('block',[18,20,28],'cell','ground'),
 'hurt':('hurt',[8,10,12,14,18],'cell','ground'),
 'fly':('knock',[20,24,28,32],'mid','body'),
 'drop':('knock',[36,39,41],'mid','body'),
 'thud':('knock',[43,45,46,48],'mid','ground'),
 'lie':('knock',[52],'mid','ground'),
 'wall':('wall',[12,13,14,15,16,17,18],'mid','body'),
 'getup':('getup',[5,8,11,14,18,22,25,28,31,33,36],'blend','ground'),
 'jab':('punch',[8,10,14,16,19,22],'cell','ground'),
 'cross':('punch',[24,26,28,30,34,38,40],'cell','ground'),
 'finish':('finish',[7,9,13,17,19,21,25,29,31,33,35,38],'cell','ground'),
 'cut':('flurry',[3,9,10,11,16,17,22,23,24,28,29,30,32,34,36,37,38,40],'cell','ground'),
 'kick':('firzen',[8,10,11,12,14,16,18,21,28,34,44,47,49],'cell','ground'),   # his own run kick (after his six drawings), AutoSprite "firzenA"
 'round':('round',[7,10,13,16,18,19,22,25,28,31],'mid','body'),
 'drawcut':('drawcut',[19,21,22,23,24,26,30,38],'cell','ground'),
 'sheathe':('sword1',[24,34,38,39,40,42,46],'cell','ground'),
 'knee':('knee',[16,18,20,22,25,38,42],'cell','ground'),
 'launcher':('launcher',[18,22,23,24,27,33,39,41,44],'cell','ground'),
 'airpunch':('airpunch',[2,3,5,7,8,9,10,12,14,15,16],'cell','body'),
 'axekick':('axekick',[12,14,16,18,21,22,24],'cell','body'),
 'surge':('surge',[8,11,14,20,21,22,24,25,26,28,34,44,46,48],'cell','ground'),
 'rush':('rush',[6,8,12,18,24,30,48],'cell','ground'),
}
MATHILDE={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[20,22,24,26,27,29,31,33,35,37,39,40,42,44],'cell','ground'),
 'run':('run',[16,17,19,20,21,23,24,25,27,28,29,31],'clip','ground'),
 'roll':('roll',[10,12,14,16,18,20,22,24,26,28,30,34,38],'mid','ground'),
 'squat':('jump',[14,17],'cell','ground'),
 'rise':('jump',[21,22],'mid','body'),
 'apex':('jump',[24,28,32],'mid','body'),
 'down':('jump',[35],'mid','body'),
 'land':('jump',[38,41],'mid','ground'),
 'block':('block',[18,22,30],'cell','ground'),
 'hurt':('hurt',[10,12,14,18,22],'cell','ground'),
 'fly':('knock',[20,22,25,29],'mid','body'),
 'drop':('knock',[31,32,33],'mid','body'),
 'thud':('knock',[35,37,39,42],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[31,32,33,34,36,40,44],'mid','body'),
 'getup':('getup',[6,9,12,16,20,25,27,30,32,34,38],'blend','ground'),
 'jab':('combo',[6,7,8,9,10,12],'cell','ground'),
 'poke':('combo',[16,17,18,19,20,22,25],'cell','ground'),
 'smash':('heel',[11,12,15,16,17,19,21,30,37,39,41,45,48],'cell','ground'),
 'high':('high',[12,13,14,15,16,20,30,40,42,44,47],'cell','ground'),
 'thrust':('thrust',[8,11,15,19,20,24,32,44,49,52],'cell','ground'),
 'air':('airkick',[12,14,16,20,26,38,50],'mid','body'),
 'flip':('flip',[16,18,20,23,26,29,32,35,38,40,42],'mid','body'),
 'vault':('vault',[14,16,18,20,22,24,27,31,34,36,37,38,39,41],'mid','body'),
 'launch':('launch',[19,21,22,23,24,25,27,30,36],'mid','body'),
 'whirl':('whirl',[4,5,7,9,12,15,17,20,22,25,27,31,34,37,40,43,45,47],'cell','ground'),
 'toss':('cast',[4,7,10,13,16,20,28,36,40],'cell','ground'),
 'twirl':('twirl',[8,10,12,14,16,18,20,22,24,26,28,30,32,34,38,41,43,46,48],'cell','ground'),
 'dive':('dive',[10,12,13,15,17,18,19,21,30,50],'mid','body'),
}
COD1EH={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[10,12,14,15,17,19,21,22,24,26,28,30,31,33],'cell','ground'),
 'run':('run',[27,29,31,33,35,37,38,40,42,44,46,48],'clip','ground'),
 'roll':('roll',[8,10,14,16,18,20,22,24,26,28],'cell','ground'),
 'squat':('jump',[12,15],'cell','ground'),
 'rise':('jump',[19,20],'mid','body'),
 'apex':('jump',[22,26,30],'mid','body'),
 'down':('jump',[32],'mid','body'),
 'land':('jump',[36,40],'mid','ground'),
 'block':('block',[13,17,26],'cell','ground'),
 'hurt':('hurt',[12,14,16,20,28],'cell','ground'),
 'fly':('knock',[14,20,26,30],'mid','body'),
 'drop':('knock',[32,34,36],'mid','body'),
 'thud':('knock',[38,40,43,47],'mid','ground'),
 'lie':('knock',[52],'mid','ground'),
 'wall':('wall',[12,14,16,19,22,28,36],'mid','body'),
 'getup':('getup',[12,14,18,22,23,25,27,29,31,33,38],'blend','ground'),
 'stab':('blade',[5,7,8,9,13,16,24],'cell','ground'),
 'up':('blade',[34,36,37,38,40,42,44,46],'cell','ground'),
 'lunge':('lunge',[11,12,13,14,16,20,30,41,43,45],'cell','ground'),
 'air':('airs',[7,10,13,16,18,20,22,25,27],'mid','body'),
 'throw':('throw',[8,9,10,11,13,17,24,25,26,28,32,40,43],'cell','ground'),
 'fan':('fan',[8,11,14,17,19,21,26,36,40,44],'cell','ground'),
 'bomb':('flip',[7,9,11,12,13],'cell','ground'),
 'flip':('flip',[20,22,23,24,25,26,28,29,31,32],'mid','body'),
 'rope':('rope',[7,10,12,15,18,24,32,38,42],'cell','ground'),
 'seal':('seal',[10,13,16,22,30],'cell','ground'),
 'izuna':('izuna',[10,15,16],'cell','ground'),
 'drop2':('izuna',[17,18,20,26,30,31,33,34,35,37],'mid','body'),
}
J4JC3={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[15,17,19,21,23,25,27,28,30,32,34,36,38,40],'cell','ground'),
 'run':('run',[24,25,26,28,29,30,31,32,33,34,36,37],'clip','ground'),
 'roll':('roll',[10,12,13,14,16,18,22,23,26,28,30,33],'cell','ground'),
 'squat':('jump',[7,10],'cell','ground'),
 'rise':('jump',[15,16],'mid','body'),
 'apex':('jump',[19,24,29],'mid','body'),
 'down':('jump',[32],'mid','body'),
 'land':('jump',[33,43],'mid','ground'),
 'block':('block',[18,20,30],'cell','ground'),
 'hurt':('hurt',[2,4,6,10,22],'cell','ground'),
 'fly':('knock',[11,16,24,33],'mid','body'),
 'drop':('knock',[36,37,38],'mid','body'),
 'thud':('knock',[40,42,44,48],'mid','ground'),
 'lie':('knock',[53],'mid','ground'),
 'wall':('wall',[4,6,8,12,20,32,44],'mid','body'),
 'getup':('getup',[2,8,13,16,20,25,30,34,38,41,44],'blend','ground'),
 'jab':('punch',[4,5,7,9,12,13],'cell','ground'),
 'hook':('punch',[14,15,17,20,22,25,28],'cell','ground'),
 'upper':('punch',[28,30,31,32,33,36,41,43,45],'cell','ground'),
 'hop':('airs',[18,20,22,24,28,34,40,44,50],'cell','ground'),
 'air':('airs',[18,20,22,24,28,34,40],'mid','body'),
 'ram':('headbutt',[4,6,7,8,12,20,34,37,39],'cell','ground'),
 'call':('call',[3,4,5,6,12,19,20,21,23,28,38,43,45],'cell','ground'),
 'swing':('swing',[5,7,9,10,12,14,16,18,20,36,38,40,42],'cell','ground'),
 'blow':('blow',[2,4,6,10,16,20,22,25,30,38,47,50,52],'cell','ground'),
 'whistle':('whistle',[4,7,10,14,20,26,29,31,33,40,46,49],'cell','ground'),
 'hammer':('hammer',[2,3,4,6,8,9,10,11,12,13,14,15,17],'cell','ground'),
}
GODSCHALK={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[14,16,18,20,23,25,27,29,31,33,35,38,40,42],'cell','ground'),
 'run':('run',[16,18,19,20,22,24,25,26,28,30,31,32],'clip','ground'),
 'roll':('roll',[9,11,13,15,17,19,21,23,26,29,33,39],'cell','ground'),
 'squat':('jump',[6,9],'cell','ground'),
 'rise':('jump',[14,15],'mid','body'),
 'apex':('jump',[18,22,28],'mid','body'),
 'down':('jump',[30],'mid','body'),
 'land':('jump',[34,42],'mid','ground'),
 'block':('block',[10,12,24],'cell','ground'),
 'hurt':('hurt',[14,16,20,26,32],'cell','ground'),
 'fly':('knock',[12,16,22,28],'mid','body'),
 'drop':('knock',[31,32,34],'mid','body'),
 'thud':('knock',[35,37,39,42],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[8,12,14,16,20,28,46],'mid','body'),
 'getup':('getup',[6,9,11,14,18,22,28,33,35,37,41],'blend','ground'),
 'shoot':('shoot',[4,8,11,12,14,20,30],'cell','ground'),
 'whip':('whip',[5,8,10,11,13,17],'cell','ground'),
 'over':('whip',[20,22,23,24,25,26,28,34],'cell','ground'),
 'hop':('airs',[8,10,12,14,16,20,30,36,38,42],'cell','ground'),
 'air':('airs',[10,12,14,16,22,30,36,38],'mid','body'),
 'aim':('aim',[6,10,14,15,20,24,30,40],'cell','ground'),
 'spin':('spin',range(4,42,2),'cell','ground'),
 'slide':('slide',[8,10,12,20,38,40,42,46,50],'cell','ground'),
 'hip':('hip',[12,15,17,19,20,21,22,23,25,30,39,42,45,48],'cell','ground'),
 'drink':('drink',[6,10,14,17,20,24,28,32,35,38,42,46,49],'cell','ground'),
 'coin':('coin',[6,10,14,16,18,20,24,28,32,38],'cell','ground'),
 'arms':('arms',[2,5,7,8,9,10,12,16,24,34,44,49,51,53],'cell','ground'),
}
SJO={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[26,28,30,32,34,36,38,40,42,44,46,48,50,52],'cell','ground'),
 'run':('run',range(10,22),'clip','ground'),
 'roll':('roll',[11,12,13,14,17,20,22,25,31,34,37,40],'cell','ground'),
 'squat':('jump',[14,18],'cell','ground'),
 'rise':('jump',[22,24],'mid','body'),
 'apex':('jump',[26,30,34],'mid','body'),
 'down':('jump',[38],'mid','body'),
 'land':('jump',[42,45],'mid','ground'),
 'block':('block',[8,10,26],'cell','ground'),
 'hurt':('hurt',[18,20,24,30,40],'cell','ground'),
 'fly':('knock',[15,17,20,23],'mid','body'),
 'drop':('knock',[25,27,29],'mid','body'),
 'thud':('knock',[31,33,37,40],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[29,30,31,32,33,36,42],'mid','body'),
 'getup':('getup',[8,10,12,14,17,20,24,28,31,34,38],'blend','ground'),
 'jab':('combo',[12,13,14,15,20,26,28],'cell','ground'),
 'cross':('combo',[44,46,47,48,50,54],'cell','ground'),
 'hook':('hook',[22,24,25,26,30,34,39],'cell','ground'),
 'upper':('hook',[40,41,44,46,50],'cell','ground'),
 'ram':('tackle',[10,12,14,16,20,30,42,44,46,50],'cell','ground'),
 'air':('airs',[14,15,16,17,18,20,26,34],'mid','body'),
 'mach':('mach',[13,16,20,22,23,24,26,32,40,46,48,50,52],'cell','ground'),
 'knee':('fknee',[8,10,11,12,16,30,42,46],'mid','body'),
 'heave':('heave',[13,18,23,26,28,31,34,38,42,50],'cell','ground'),
 'pound':('mount',[9,10,11,12,13,15,17,19,21,22,25,28,30,32,34,36],'cell','ground'),
 'turn':('turn',[16,18,20,26,34,36,37,38,40,46,54],'cell','ground'),
 'sway':('sway',[10,13,18,24,26,28,30,32,33,34,38,39,41,44,46,48,52,54],'cell','ground'),
}
JETH={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',range(16,44,2),'cell','ground'),
 'run':('run',[12,13,14,15,16,17,18,19,20,21,22,23,24,25],'clip','ground'),
 'roll':('roll',[21,23,24,26,28,29,30,32,34,37,40,43],'cell','ground'),
 'squat':('jump',[12,16],'cell','ground'),
 'rise':('jump',[23,24],'mid','body'),
 'apex':('jump',[26,30,34],'mid','body'),
 'down':('jump',[36],'mid','body'),
 'land':('jump',[38,44],'mid','ground'),
 'block':('block',[22,25,30],'cell','ground'),
 'hurt':('hurt',[12,14,18,26,34],'cell','ground'),
 'fly':('knock',[15,17,21,27],'mid','body'),
 'drop':('knock',[30,32,33],'mid','body'),
 'thud':('knock',[35,36,37,39],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[25,26,27,28,30,34,36],'mid','body'),
 'getup':('getup',[2,6,8,11,12,16,20,24,26,28,31],'blend','ground'),
 'poke':('poke',[20,22,23,24,28,38,39,40],'cell','ground'),
 'swing':('swing',[12,15,19,20,21,22,23,24,34,35],'cell','ground'),
 'slam':('slam',[12,16,20,26,28,29,30,32,36,44],'cell','ground'),
 'push':('push',[16,19,21,24,30,38,42,44,46],'cell','ground'),
 'air':('airs',[24,26,28,30,31,32,34,36,38],'mid','body'),
 'carrot':('carrot',[12,14,16,20,24,28,30,31,32,33,35,38,41,43,44,45,46,50],'cell','ground'),
 'plant':('plant',[10,12,14,16,17,18,22,30,38,42,45,47,49],'cell','ground'),
 'scoop':('scoop',[12,15,18,22,26,27,28,29,30,31,32,34,38,44,46],'cell','ground'),
 'lariat':('lariat',[10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50],'cell','ground'),
 'plop':('release',[8,10,11,12,14,20,24,28,46,48],'cell','ground'),
}
IAMKAOS={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',range(8,50,3),'cell','ground'),
 'run':('run',range(10,24),'clip','ground'),
 'roll':('roll',[18,20,22,24,26,28,30,32,34,36,42,46],'cell','ground'),
 'squat':('jump',[6,8],'cell','ground'),
 'rise':('jump',[14,16],'mid','body'),
 'apex':('jump',[18,22,28],'mid','body'),
 'down':('jump',[34],'mid','body'),
 'land':('jump',[36,42],'mid','ground'),
 'block':('block',[22,24,28],'cell','ground'),
 'hurt':('hurt',[20,22,26,32,42],'cell','ground'),
 'fly':('knock',[16,17,18,20],'mid','body'),
 'drop':('knock',[21,22,24],'mid','body'),
 'thud':('knock',[26,28,30,32],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[28,30,32,36,40,44,48],'mid','body'),
 'getup':('getup',[4,10,14,16,18,20,24,28,31,34,38],'blend','ground'),
 'blast':('blast',[8,12,16,20,24,25,26,30,38,46],'cell','ground'),
 'swing':('swing',[8,12,14,16,18,20,22,28,34,38,42],'cell','ground'),
 'airs':('airs',[22,24,26,28,30,32,38,46],'mid','body'),
 'ball':('ball',[10,13,15,17,19,22,24,26,30,38,50,54],'cell','ground'),
 'totem':('totem',[8,10,12,14,16,19,22,23,24,28,34,44,54],'cell','ground'),
 'disc':('disc',[12,14,16,18,22,26,28,30,32,34,36,40,46,50],'cell','ground'),
 'bubble':('bubble',[4,8,12,16,20,22,24,28,32,38,44,50],'cell','ground'),
 'blink':('blink',range(22,54,2),'cell','ground'),
 'switch':('switch',[8,12,15,16,18,20,24,28,32,34,36,40,46],'cell','ground'),
}
BRIEFKEES={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',range(0,28,2),'cell','ground'),
 'run':('run2',range(0,14),'clip','ground'),
 'roll':('roll',[18,20,22,24,28,30,34,38,44,46,48,50],'cell','ground'),
 'squat':('jump',[24,28],'cell','ground'),
 'rise':('jump',[30,32],'mid','body'),
 'apex':('jump',[34,38,44],'mid','body'),
 'down':('jump',[46],'mid','body'),
 'land':('jump',[48,52],'mid','ground'),
 'block':('block',[22,24,28],'cell','ground'),
 'hurt':('hurt',[26,28,30,32,34],'cell','ground'),
 'fly':('knock',[10,12,16,20],'mid','body'),
 'drop':('knock',[22,23,24],'mid','body'),
 'thud':('knock',[26,28,34,36],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('wall',[30,32,34,36,38,40,42],'mid','body'),
 'getup':('getup',[2,8,10,12,14,16,18,20,22,24,28],'blend','ground'),
 'jab':('jab',[12,14,16,40,42,44],'cell','ground'),
 'swing':('swing2',[18,20,22,24,30,42,44,48],'cell','ground'),
 'straight':('straight',[9,10,11,12,13,15,24,42,49,50,52],'cell','ground'),
 'air':('airs',[6,10,12,14,16,18,20],'mid','body'),
 'throw':('throw',[26,30,32,34,36,38,40,50],'cell','ground'),
 'smash':('smash',[16,18,20,22,24,26,28,30,32,34,36,38,46,48],'cell','ground'),
 'reach':('slam',[8,10,12,14],'cell','ground'),
 'raise':('deadline',[8,10,12,14,16,18,24,30,38,40,42,44,46,50],'cell','ground'),
 'charge':('charge',[16,18,20,22,24,26,28,30,32,34,36,38],'cell','ground'),
 'fired':('fired',[18,20,22,24,26,32,38,44,50],'cell','ground'),
 'bonus':('bonus',[12,14,16,18,20,24,28,32,50,52],'cell','ground'),
}
CRAGG={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',range(8,50,3),'cell','ground'),
 'run':('run',range(5,20),'clip','ground'),
 'roll':('roll',[14,16,18,20,22,24,26,28,30,32,34,36],'cell','ground'),
 'squat':('jump',[8,12],'cell','ground'),
 'rise':('jump',[14,15],'mid','body'),
 'apex':('jump',[17,20,24],'mid','body'),
 'down':('jump',[26],'mid','body'),
 'land':('jump',[28,31],'mid','ground'),
 'block':('block',[14,17,26],'cell','ground'),
 'hurt':('hurt',[22,24,27,30,36],'cell','ground'),
 'fly':('knock',[14,15,17,20],'mid','body'),
 'drop':('knock',[25,30,32],'mid','body'),
 'thud':('knock',[34,36,37,39],'mid','ground'),
 'lie':('knock',[46],'mid','ground'),
 'wall':('wall',[24,25,26,28,30,34,38],'mid','body'),
 'getup':('getup',[4,8,11,13,15,18,21,25,29,32,35],'blend','ground'),
 'jab':('punch',[8,11,12,13,14,20,38],'cell','ground'),
 'cross':('punch',[39,40,41,42,46],'cell','ground'),
 'smash':('smash',[10,12,14,16,22,27,29,30,31,33,40],'cell','ground'),
 'stomp':('stomp',[8,12,14,16,18,24,29,30,31,35,42],'cell','ground'),
 'hornup':('hornup',[12,14,15,17,24,29,30,31,32,33,34,36,38,46],'cell','ground'),
 'hornram':('hornram',[18,21,22,23,24,25,26,30,44],'cell','ground'),
 'splash':('splash',[10,12,14,16,24,39],'mid','body'),
 'grab':('grab',[14,16,18,22,25,26,27,28,32],'cell','ground'),
 'hug':('hugjump',[18,20,22,24,30,42,43],'mid','body'),
 'raise':('raise',[8,10,11,12,14,26,42,45,47,50],'cell','ground'),
 'strain':('strain',[8,16,26,34,37,39,40,41,42,43,45],'cell','ground'),
}
CRAGGEX={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',range(8,50,3),'cell','ground'),
 'run':('run',range(4,18),'clip','ground'),
 'roll':('roll',[14,16,18,20,22,24,28,30,32,34,36,38],'cell','ground'),
 'squat':('jump',[8,12],'cell','ground'),
 'rise':('jump',[14,15],'mid','body'),
 'apex':('jump',[17,20,25],'mid','body'),
 'down':('jump',[28],'mid','body'),
 'land':('jump',[30,36],'mid','ground'),
 'block':('block',[18,20,28],'cell','ground'),
 'hurt':('hurt',[18,20,24,30,36],'cell','ground'),
 'fly':('knock',[16,20,23,26],'mid','body'),
 'drop':('knock',[29,31,33],'mid','body'),
 'thud':('knock',[34,35,36,38],'mid','ground'),
 'lie':('knock',[48],'mid','ground'),
 'wall':('wall',[28,30,31,32,34,37,42],'mid','body'),
 'getup':('getup',[4,8,10,12,15,19,23,27,29,31,34],'blend','ground'),
 'jab':('combo',[6,7,8,9,10,14,36,38],'cell','ground'),
 'cross':('combo',[39,40,41,42,43,48],'cell','ground'),
 'hook':('hook',[19,22,23,24,25,26,27],'cell','ground'),
 'butt':('hook',[18,20,28,30,36,44],'cell','ground'),
 'upper':('upper',[16,18,20,22,23,24,26,32],'cell','ground'),
 'flurry':('flurry',[46,47,48,49,53],'cell','ground'),
 'dive':('dive',[14,16,18,24,32,38,41,42,43,44,45,49],'cell','body'),
 'legslam':('legslam',[16,20,25,27,31,33],'mid','body'),
 'suplex':('suplex',[6,8,10,11,12,18,23,24,25,26,27,28,30,38,46,49,51,53],'cell','ground'),
 'rip':('rip',[14,18,20,24,30,33,34,35,37,38,40,44,49,50,51,52,54,55],'cell','ground'),
 'quake':('quake',[8,10,12,16,18,20,21,22,24,30],'cell','ground'),
 'air':('airs',[20,22,24,30,37,39],'mid','body'),
 'roar':('roar',[7,11,15,17,19,21,23,27,35,47],'cell','ground'),
}
EVSFAN={
 'idle':('guardk',[4,8,12,16,19,22,25,30,35,40,44,48],'cell','ground'),
 'walk':('walk',[17,19,21,22,24,26,28,30,31,33,35,37,38,40],'cell','ground'),
 'run':('run',[19,21,23,25,27,29,32,34,36,38,40,42],'clip','ground'),
 'squat':('jump',[5,8],'cell','ground'),
 'rise':('jump',[17,18],'mid','body'),
 'apex':('jump',[31,32,33],'mid','body'),
 'down':('jump',[32],'mid','body'),
 'land':('jump',[36,45],'mid','ground'),
 'block':('block',[13,16,28],'cell','ground'),
 'hurt':('hurt',[9,11,14,18,28],'cell','ground'),
 'fly':('knock',[28,31,34,36],'mid','body'),
 'drop':('knock',[38,40,41],'mid','body'),
 'thud':('knock',[44,46,47,48],'mid','ground'),
 'lie':('knock',[53],'mid','ground'),
 'wall':('knock',[24,26,28,29,30,31,32],'mid','body'),
 'getup':('getup',[6,9,11,13,15,18,22,26,28,31,33,35],'blend','ground'),
 'jab':('combo',[9,10,13,14,15,17],'cell','ground'),
 'cross':('combo',[33,35,37,38,39,41,44,48],'cell','ground'),
 'hay':('hay',[17,19,22,24,26,27,29,33,38,40,42,45],'cell','ground'),
}
EVSHUNT={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[11,13,15,17,18,20,22,24,26,28,30,31,33,35],'cell','ground'),
 'run':('run',[13,14,16,18,19,20,22,24,25,26,28,30],'clip','ground'),
 'squat':('jump',[5,8],'cell','ground'),
 'rise':('jump',[13,14],'mid','body'),
 'apex':('jump',[27,28,29],'mid','body'),
 'down':('jump',[28],'mid','body'),
 'land':('jump',[33,42],'mid','ground'),
 'block':('block',[13,16,28],'cell','ground'),
 'hurt':('hurt',[12,14,18,24,34],'cell','ground'),
 'fly':('knock',[28,31,34,36],'mid','body'),
 'drop':('knock',[38,40,41],'mid','body'),
 'thud':('knock',[44,46,47,48],'mid','ground'),
 'lie':('knock',[53],'mid','ground'),
 'wall':('knock',[25,26,27,28,29,30,32],'mid','body'),
 'getup':('getup',[12,15,18,21,25,28,31,34,37,40,43,46],'blend','ground'),
 'shoot':('shoot',[4,8,11,14,18,24,30,38,42,46,49,53],'cell','ground'),
 'kick':('kick',[17,20,22,23,24,26,29,31,33,36,39],'cell','ground'),
}
IRON={
 'idle':('s1',range(4,50,4),'cell','ground'),
 'walk':('s3',range(0,27,2),'cell','ground'),
 'run':('run2',[20,21,22,24,25,26,27,28,29,31,32,33],'clip','ground'),
 'squat':('s1',[4,8],'cell','ground'),
 'rise':('s6',[34,36],'mid','body'),
 'apex':('s6',[34,36,38],'mid','body'),
 'down':('s6',[36],'mid','body'),
 'land':('s1',[4,8],'cell','ground'),
 'block':('s8',[20,24,40],'cell','ground'),
 'hurt':('s6',[30,33,36,40,44],'cell','ground'),
 'fly':('s0',[33,35,37,39],'mid','body'),
 'drop':('s0',[41,43,45],'mid','body'),
 'thud':('s0',[46,48,50,52],'mid','ground'),
 'lie':('s0',[55],'mid','ground'),
 'wall':('s0',[33,34,35,36,37,38,39],'mid','body'),
 'getup':('getup',[2,6,8,10,12,14,18,24,28,30,33,37],'blend','ground'),
 'swing':('s4',[4,7,10,12,14,16,18,20,22],'cell','ground'),
 'chop':('s4',[22,24,26,28,30,32,34,40,44,48],'cell','ground'),
 'upper':('s10',[12,15,18,20,22,24,27,32,38,41,44,48],'cell','ground'),
 'thrust':('thrust',[20,21,22,23,24,25,26,28,30,36,24,20],'cell','ground'),
 'slam':('s5',[4,7,10,14,20,26,28,30,38,40,43,47,52,55],'cell','ground'),
 'roar':('s7',[4,8,11,14,18,24,32,40,48,55],'cell','ground'),
 'punch':('fist',[10,12,14,16,18,24,38,40,43,49],'cell','ground'),
 'cleave':('airdown',[11,13,14,15,16,17],'mid','body'),
}
URRBOT={
 'idle':('guardk', [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48], 'cell', 'ground'),
 'walk':('walk2', [2, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 30, 32, 35], 'cell', 'ground'),
 'run':('run', [10, 11, 13, 14, 16, 17, 19, 20, 22, 23, 25, 26], 'clip', 'ground'),
 'squat':('jump', [4, 6], 'cell', 'ground'),
 'rise':('jump', [8, 9], 'mid', 'body'),
 'apex':('jump', [12, 16, 20], 'mid', 'body'),
 'down':('jump', [23], 'mid', 'body'),
 'land':('jump', [27, 30], 'cell', 'ground'),
 'block':('block', [16, 20, 36], 'cell', 'ground'),
 'hurt':('hurt', [13, 16, 21, 30, 39], 'cell', 'ground'),
 'fly':('knock', [13, 15, 18, 21], 'mid', 'body'),
 'drop':('knock', [23, 25, 27], 'mid', 'body'),
 'thud':('knock', [29, 30, 32, 35], 'mid', 'ground'),
 'lie':('knock', [45], 'mid', 'ground'),
 'wall':('wall', [24, 26, 27, 31, 32, 33, 36], 'mid', 'body'),
 'getup':('getup', [2, 6, 9, 12, 15, 18, 21, 24, 27, 29, 31], 'blend', 'ground'),
 'jab':('combo', [12, 14, 15, 16, 20, 28, 30], 'cell', 'ground'),
 'cross':('combo', [30, 31, 32, 34, 41, 43, 45], 'cell', 'ground'),
 'kick':('kick', [10, 11, 12, 13, 14, 15, 16, 22, 27, 29, 31, 33], 'cell', 'ground'),
 'air':('airs', [14, 15, 16, 17, 18, 22, 34, 40], 'mid', 'body'),
 'ball':('ball', [5, 8, 12, 16, 18, 19, 20, 21, 22, 23, 28, 40, 46, 49], 'cell', 'ground'),
 'slam':('icicle', [8, 10, 12, 14, 18, 19, 20, 21, 22, 30, 44, 46, 49, 51], 'cell', 'ground'),
 'upper':('upper', [12, 16, 25, 26, 27, 28, 32, 45, 47, 49], 'cell', 'ground'),
 'sweep':('sweep', [14, 16, 19, 21, 23, 25, 27, 31, 36, 40], 'cell', 'ground'),
 'palms':('palms', [16, 19, 21, 23, 27, 34, 43, 46], 'cell', 'ground'),
 'slamair':('airdown', [8, 10, 13, 14, 15, 17, 18], 'mid', 'body'),
}
DSS={
 'idle':('guardk', [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48], 'cell', 'ground'),
 'walk':('walk2', [4, 7, 9, 12, 15, 18, 20, 23, 26, 28, 31, 34, 37, 40], 'cell', 'ground'),
 'run':('run', [9, 10, 11, 13, 14, 15, 16, 18, 19, 20, 22, 23], 'clip', 'ground'),
 'squat':('jump', [16, 20], 'cell', 'ground'),
 'rise':('jump', [26, 27], 'mid', 'body'),
 'apex':('jump', [29, 34, 40], 'mid', 'body'),
 'down':('jump', [44], 'mid', 'body'),
 'land':('jump', [46, 50], 'cell', 'ground'),
 'block':('block', [21, 24, 40], 'cell', 'ground'),
 'hurt':('hurt', [27, 30, 32, 34, 40], 'cell', 'ground'),
 'fly':('knock', [13, 15, 18, 21], 'mid', 'body'),
 'drop':('knock', [24, 26, 28], 'mid', 'body'),
 'thud':('knock', [29, 31, 33, 37], 'mid', 'ground'),
 'lie':('knock', [52], 'mid', 'ground'),
 'wall':('wall', [18, 19, 20, 21, 24, 30, 40], 'mid', 'body'),
 'getup':('getup', [2, 7, 10, 12, 15, 18, 21, 24, 28, 34, 37, 40], 'blend', 'ground'),
 'jab':('combo', [4, 5, 6, 7, 10, 16, 18], 'cell', 'ground'),
 'cross':('combo', [25, 26, 27, 28, 30, 33, 35], 'cell', 'ground'),
 'kick':('kick', [18, 20, 22, 23, 24, 25, 26, 30, 37, 38, 40, 42, 45], 'cell', 'ground'),
 'air':('airs', [17, 18, 19, 20, 21, 22, 26, 44], 'mid', 'body'),
 'ball':('ball', [10, 12, 14, 17, 18, 19, 20, 26, 40, 42, 45], 'cell', 'ground'),
 'dip':('flip', [16, 20, 22, 24], 'cell', 'ground'),
 'flip':('flip', [25, 26, 27, 28, 29, 30, 31, 38, 39, 40, 42, 44, 46], 'mid', 'body'),
 'kicks':('kicks', [6, 8, 9, 13, 14, 16, 19, 21, 24, 25, 28, 31, 32, 33, 35, 36, 38, 40, 42], 'cell', 'ground'),
 'kneeup':('kneeup', [4, 6, 7, 8, 9, 11, 14, 18, 20], 'cell', 'ground'),
 'spinback':('spinback', [14, 17, 19, 21, 23, 28, 33, 35, 37, 42], 'cell', 'ground'),
 'airkick':('airdown', [13, 14, 15, 16, 18, 20, 21], 'mid', 'body'),
}
BENNIWR={
 'idle':('guardk', [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48], 'cell', 'ground'),
 'walk':('walk2', [5, 7, 10, 12, 15, 17, 19, 22, 24, 26, 29, 31, 33, 36], 'cell', 'ground'),
 'run':('run', [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21], 'clip', 'ground'),
 'squat':('jump', [14, 16], 'cell', 'ground'),
 'rise':('jump', [21, 22], 'mid', 'body'),
 'apex':('jump', [24, 30, 36], 'mid', 'body'),
 'down':('jump', [40], 'mid', 'body'),
 'land':('jump', [42, 44], 'cell', 'ground'),
 'block':('block', [12, 15, 30], 'cell', 'ground'),
 'hurt':('hurt', [14, 17, 20, 22, 30], 'cell', 'ground'),
 'fly':('knock', [13, 15, 17, 19], 'mid', 'body'),
 'drop':('knock', [21, 24, 27], 'mid', 'body'),
 'thud':('knock', [29, 31, 33, 36], 'mid', 'ground'),
 'lie':('getup', [0], 'mid', 'ground'),
 'wall':('wall', [15, 17, 19, 20, 21, 24, 40], 'mid', 'body'),
 'getup':('getup', [3, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39], 'blend', 'ground'),
 'jab':('rush', [9, 10, 11, 13, 14], 'cell', 'ground'),
 'cross':('combo', [22, 24, 25, 26, 27, 30, 38, 41, 44], 'cell', 'ground'),
 'kick':('kick', [14, 15, 17, 18, 19, 20, 24, 35, 37, 39, 41, 43], 'cell', 'ground'),
 'air':('airs', [10, 12, 13, 14, 15, 20, 30, 40], 'mid', 'body'),
 'ball':('ball', [12, 14, 15, 16, 17, 18, 24, 40, 42, 45], 'cell', 'ground'),
 'flurry':('rush', [10, 11, 13, 14, 16, 18, 20, 22, 23, 25, 26, 28, 32, 34, 36, 38, 40, 46, 47, 48, 51], 'cell', 'ground'),
 'dip':('dragon', [14, 18, 22], 'cell', 'ground'),
 'dragon':('dragon', [23, 24, 25, 26, 34, 50, 51], 'mid', 'body'),
 'beam':('beam', [10, 12, 13, 14, 16, 22, 28, 36, 37, 39, 40, 46, 54], 'cell', 'ground'),
 'elbow':('elbow', [14, 16, 18, 21, 29, 36, 40], 'cell', 'ground'),
 'wheel':('wheel', [12, 15, 17, 19, 21, 24, 26, 28, 31, 35, 40], 'cell', 'ground'),
 'airfist':('airdown', [1, 4, 7, 9, 11, 14, 17], 'mid', 'body'),
}
EISOMARTO={
 'idle':('guardk', [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48], 'cell', 'ground'),
 'walk':('walk', [6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45], 'cell', 'ground'),
 'run':('run', [3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15], 'clip', 'ground'),
 'squat':('jump', [10, 12], 'cell', 'ground'),
 'rise':('jump', [15, 16], 'mid', 'body'),
 'apex':('jump', [18, 26, 34], 'mid', 'body'),
 'down':('jump', [38], 'mid', 'body'),
 'land':('jump', [40, 43], 'cell', 'ground'),
 'block':('block', [12, 15, 30], 'cell', 'ground'),
 'hurt':('hurt', [14, 18, 23, 27, 31], 'cell', 'ground'),
 'fly':('knock', [14, 17, 20, 27], 'mid', 'body'),
 'drop':('knock', [31, 34, 36], 'mid', 'body'),
 'thud':('knock', [39, 41, 43, 46], 'mid', 'ground'),
 'lie':('knock', [54], 'mid', 'ground'),
 'wall':('wall', [12, 14, 16, 18, 20, 22, 24], 'mid', 'body'),
 'getup':('getup', [2, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37], 'blend', 'ground'),
 'jab':('point', [8, 10, 11, 12, 15, 18, 21], 'cell', 'ground'),
 'cross':('combo', [26, 27, 28, 29, 34, 41, 44, 46], 'cell', 'ground'),
 'kick':('kick', [16, 18, 20, 22, 23, 24, 26, 30, 32, 34, 37, 40], 'cell', 'ground'),
 'air':('airs', [16, 18, 20, 22, 24, 28, 40, 50], 'mid', 'body'),
 'storm':('storm', [9, 12, 14, 16, 18, 22, 30, 34, 36, 38, 44, 52], 'cell', 'ground'),
 'blade':('blade', [6, 9, 11, 12, 13, 14, 18, 20, 21, 23, 29, 31, 32, 34, 38, 40], 'cell', 'ground'),
 'toss':('toss', [12, 15, 17, 18, 20, 22, 30, 42, 45], 'cell', 'ground'),
 'dip':('rise', [18, 22, 25], 'cell', 'ground'),
 'spin':('rise', [26, 27, 28, 29, 30, 32, 34, 36, 38, 39, 41, 43, 45], 'mid', 'body'),
 'cut':('cut', [9, 12, 13, 14, 15, 16, 18, 24, 30, 33, 36], 'cell', 'ground'),
 'blast':('blast', [20, 22, 23, 24, 26, 28, 36, 42, 45], 'cell', 'ground'),
 'spinair':('airspin', [7, 8, 9, 10, 11, 12, 13, 14, 16], 'mid', 'body'),
}
KBAN={                                                                                    # the KeeN clan of stage 2
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[16,18,19,21,23,25,26,28,30,31,33,35,37,38],'cell','ground'),
 'run':('run',range(17,29),'clip','ground'),
 'squat':('jump',[13,15],'cell','ground'),
 'rise':('jump',[23,24],'mid','body'),
 'apex':('jump',[26,30,35],'mid','body'),
 'down':('jump',[40],'mid','body'),
 'land':('jump',[45,49],'mid','ground'),
 'block':('block',[13,14,15],'cell','ground'),
 'hurt':('hurt',[32,33,35,38,42],'cell','ground'),
 'fly':('knock',[24,28,31,34],'mid','body'),
 'drop':('knock',[36,38,40],'mid','body'),
 'thud':('knock',[42,44,46,48],'mid','ground'),
 'lie':('knock',[53],'mid','ground'),
 'wall':('knock',[24,25,26,28,30,32,34],'mid','body'),
 'getup':('getup',[4,8,11,14,18,22,25,28,31,34,37],'blend','ground'),
 'jab':('combo',[18,20,21,22,26,28],'cell','ground'),
 'cross':('combo',[28,29,30,32,36,40,41,43],'cell','ground'),
 'round':('round',[8,10,11,12,13,14,15,16,17,19,22,26,30,33,36],'cell','ground'),
 'elbow':('elbow',[17,19,21,22,23,24,25,26,30,42,44,46],'cell','ground'),
}
KHUNT={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[16,18,20,22,23,25,27,29,31,33,35,36,38,40],'cell','ground'),
 'run':('run',[27,28,29,30,31,32,33,35,36,37,38,39],'clip','ground'),
 'squat':('jump',[17,20],'cell','ground'),
 'rise':('jump',[28,29],'mid','body'),
 'apex':('jump',[31,35,39],'mid','body'),
 'down':('jump',[43],'mid','body'),
 'land':('jump',[47,53],'mid','ground'),
 'block':('block',[29,31,36],'cell','ground'),
 'hurt':('hurt',[12,14,17,20,40],'cell','ground'),
 'fly':('knock',[11,14,18,22],'mid','body'),
 'drop':('knock',[26,28,30],'mid','body'),
 'thud':('knock',[33,36,39,42],'mid','ground'),
 'lie':('knock',[50],'mid','ground'),
 'wall':('knock',[10,11,12,14,17,20,24],'mid','body'),
 'getup':('getup',[4,8,11,14,18,22,25,28,31,34,37],'blend','ground'),
 'shoot':('shoot',[5,8,12,15,18,21,24,26,30,36,42,46,51,54],'cell','ground'),
 'volley':('volley',[8,10,12,14,17,18,21,26,30,36,42,44,48,52,54],'cell','ground'),
 'kick':('kick',[10,14,16,17,18,19,20,21,23,25,28,31,34],'cell','ground'),
}
KTHAI={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[16,18,20,22,23,25,27,29,31,33,35,36,38,40],'cell','ground'),
 'run':('run',[16,17,18,19,20,21,22,24,25,26,27,28],'clip','ground'),
 'squat':('jump',[11,14],'cell','ground'),
 'rise':('jump',[20,21],'mid','body'),
 'apex':('jump',[23,27,32],'mid','body'),
 'down':('jump',[35],'mid','body'),
 'land':('jump',[39,45],'mid','ground'),
 'block':('block',[27,29,34],'cell','ground'),
 'hurt':('hurt',[26,28,30,32,23],'cell','ground'),
 'fly':('knock',[20,23,26,29],'mid','body'),
 'drop':('knock',[31,32,34],'mid','body'),
 'thud':('knock',[36,39,42,45],'mid','ground'),
 'lie':('knock',[52],'mid','ground'),
 'wall':('knock',[17,18,19,20,22,24,27],'mid','body'),
 'getup':('getup',[4,8,11,14,18,22,25,28,31,34,37],'blend','ground'),
 'jab':('punch',[12,13,14,16,19,20],'cell','ground'),
 'cross':('punch',[22,23,24,26,28,29,43,46],'cell','ground'),
 'high':('kick',[14,16,18,20,21,22,23,24,25,27,30,33,36],'cell','ground'),
 'kneeup':('flyknee',[10,12,13,14],'cell','ground'),
 'knee':('flyknee',[15,16,17,18,19],'mid','body'),
 'wind':('jaguar',[17,19,21],'cell','ground'),
 'jaguar':('jaguar',[23,24,25,26,28,30,33,35,38],'mid','body'),
}
KBEAR={
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[8,10,13,15,17,20,22,24,27,29,32,34,36,39],'cell','ground'),
 'run':('run',[16,17,19,20,21,23,24,25,27,28,29,31],'clip','ground'),
 'squat':('jump',[10,13],'cell','ground'),
 'rise':('jump',[22,23],'mid','body'),
 'apex':('jump',[25,28,32],'mid','body'),
 'down':('jump',[35],'mid','body'),
 'land':('jump',[39,46],'mid','ground'),
 'block':('block',[19,21,30],'cell','ground'),
 'hurt':('hurt',[29,31,33,37,40],'cell','ground'),
 'fly':('knock',[20,23,27,31],'mid','body'),
 'drop':('knock',[34,36,37],'mid','body'),
 'thud':('knock',[38,41,42,45],'mid','ground'),
 'lie':('knock',[52],'mid','ground'),
 'wall':('knock',[19,20,21,23,25,28,31],'mid','body'),
 'getup':('getup',[4,8,12,16,19,22,25,28,31,34,37],'blend','ground'),
 'hook':('punch',[14,16,18,19,20,21,22,23,24,27,33],'cell','ground'),
 'slide':('slide',[12,14,15,16,17,18,22,30,41,44,46,49],'cell','ground'),
 'grab':('grab',[16,20,22,24,25,26,27,28,30],'cell','ground'),
 'throw':('throw',[8,12,16,20,24,27,31,35,38,40,41,42,43,46,50],'cell','ground'),
}
KTITAN={                                                                                  # the boss of 2-1: one arm of stone, and a ball
 'idle':('guardk',range(4,50,4),'cell','ground'),
 'walk':('walk',[16,18,20,22,24,26,28,30,31,33,35,37,39,41],'cell','ground'),
 'run':('run',[33,34,35,36,38,39,40,41,42,44,45,46],'clip','ground'),
 'squat':('jump',[6,10],'cell','ground'),
 'rise':('jump',[14,15],'mid','body'),
 'apex':('jump',[17,20,24],'mid','body'),
 'down':('jump',[26],'mid','body'),
 'land':('jump',[29,33],'mid','ground'),
 'block':('block',[10,13,20],'cell','ground'),
 'hurt':('hurt',[7,8,10,14,24],'cell','ground'),
 'fly':('knock',[20,24,29,33],'mid','body'),
 'drop':('knock',[35,36,37],'mid','body'),
 'thud':('knock',[38,39,41,44],'mid','ground'),
 'lie':('knock',[52],'mid','ground'),
 'wall':('knock',[18,19,20,22,24,27,30],'mid','body'),
 'getup':('getup',[4,8,12,16,19,22,25,28,31,34,37],'blend','ground'),
 'jab':('combo',[3,5,6,7,8,12],'cell','ground'),
 'hook':('combo',[12,13,15,16,17,21,24,26,28],'cell','ground'),
 'smash':('smash',[4,8,10,11,14,17,18,19,20,22,30,34,36,38],'cell','ground'),
 'charge':('charge',[4,7,9,12,14,15,16,17,22,30,33,34,36],'cell','ground'),
 'upper':('upper',[4,7,9,11,12,13,14,15,16,18,24,31,34,36],'cell','ground'),
 'shot':('shot',[3,5,9,11,13,15,16,17,20,26,30,32,34],'cell','ground'),
 'flick':('trick',[4,6,10,11,12,13,14,15,16,17],'cell','ground'),
 'dip':('bicycle',[4,8,9],'cell','ground'),
 'volley':('volley',[15,17,18,20,22,30,38,41],'mid','body'),
 'pound':('pound',[15,17,18,19,22,25,27,29,30,31,36,41],'cell','ground'),
 'grab':('reach',[8,11,14,16,17,20,29,41,44,50],'cell','ground'),
 'over':('overhead',[0,6,11,14,17,20,23,26,30,40],'mid','body'),
 'rollout':('backfall',[28,30,32,34,36,38,40,42,43,45],'mid','body'),
 'airsmash':('airdown',[6,8,10,11,12,13,14,17],'mid','body'),
}
BOSSES={'urrbot':(URRBOT,'raw/u',14,1.05),'dss':(DSS,'raw/d',12,1.05),'benniwr':(BENNIWR,'raw/w',12,1.05),'eisomarto':(EISOMARTO,'raw/o',12,1.07)}
CFG={**BOSSES,'keentitan':(KTITAN,'raw/ti',0,1),'keenban':(KBAN,'raw/kb',22,1),'keenhunt':(KHUNT,'raw/kh',9,1),'keenthai':(KTHAI,'raw/kt',22,1),'keenbear':(KBEAR,'raw/kw',18,1),'ironhide':(IRON,'raw/ih',0,1),'evsfan':(EVSFAN,'raw/ef',0,1),'evshunt':(EVSHUNT,'raw/eh',0,1),'nox':(NOX,'raw/b',30,1),'kries':(KRIES,'raw/k',15,1),'mathilde':(MATHILDE,'raw/m',34,.85),'cod1eh':(COD1EH,'raw/c',37,1),'j4jc3':(J4JC3,'raw/j',39,5.28/6.25),'godschalk':(GODSCHALK,'raw/g',35,1),'sjo':(SJO,'raw/s',30,1),'jeth':(JETH,'raw/t',34,1),'briefkees':(BRIEFKEES,'raw/bk',9,1.016),'iamkaos':(IAMKAOS,'raw/ka',0,1.03),'cragg':(CRAGG,'raw/ch',33,1.15),'craggex':(CRAGGEX,'raw/cx',33,1.09)}
WHO=sys.argv[1] if len(sys.argv)>1 else 'nox'; C,DIR,KNOCK,SIZE=CFG[WHO]; OLD=WHO in('nox','kries'); CACHE=f'raw/cache/{WHO}'; os.makedirs(CACHE,exist_ok=True)
BOSS=WHO in BOSSES; KEEN=WHO.startswith('keen')
if KEEN: PPU=6.2 if WHO=='keenbear' else 5.8 if WHO=='keentitan' else 6.6                                                                         # seven of them at once is an ordinary wave
if BOSS: PPU=6.0                                                                         # the last stage shows them all at once
if WHO=='iamkaos': PPU=6.6                                                               # long staff, wide drawings
if WHO.startswith('cragg') or WHO=='briefkees': PPU=6.3                                                      # two sets of drawings for one fighter: a little less sharp, a lot less memory
EVS=WHO.startswith('evs') or WHO=='ironhide'                                          # drawn larger: 9.07 px a unit, feet where the clip says
if EVS: NAT={768:5.9 if WHO=='ironhide' else 9.07}
sheets={}
def sheet(n):
    if n not in sheets: sheets[n]=(cv2.imread(f'{DIR}/{n}.png',cv2.IMREAD_UNCHANGED),json.load(open(f'{DIR}/{n}.json'))['frames'])
    return sheets[n]
def body(f):
    m=(f[...,3]>170).astype('uint8') if WHO=='sjo' or BOSS else ((f[...,3]>170)&((f[...,:3].max(2)<165) if OLD else (f[...,:3].min(2)<140))).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),'uint8'))
    n,l,s,_=cv2.connectedComponentsWithStats(m); return l==1+np.argmax(s[1:,4])
items=[]; meta={}; same={}
BIG={'knee':9.05,'airpunch':9.05,'axekick':9.05,'launcher':5.62,'firzen':5.62} if WHO=='kries' else {'swing2':5.28*.74,'straight':5.28*.74} if WHO=='briefkees' else dict.fromkeys(('jump','knock','swing','airs','ball','totem','disc','bubble'),5.28*.8) if WHO=='iamkaos' else {'blast':5.28*1.727} if WHO=='eisomarto' else {'airdown':5.28*1.3} if WHO=='benniwr' else {'airdown':5.9*1.08} if WHO=='ironhide' else {'reach':5.28*1.555,'airdown':5.28*1.38,'overhead':5.28*.68,'backfall':5.28*.68} if WHO=='keentitan' else {}      # sheets in another scale: px a unit, feet where the clip says
N0,F0=dict(NAT),dict(FOOT); MIDDLE={'reach':411,'blast':386}                                   # sheets that came out larger: where his middle is
for clip,(sh,fr,ax,ay) in C.items():
    if not os.path.exists(f'{DIR}/{sh}.png'): print('MISSING',sh); continue
    im,at=sheet(sh); L=[]
    NAT,FOOT=dict(N0),dict(F0)
    if sh in BIG: NAT={768:BIG[sh]}; FOOT={768:round(json.load(open(f'{DIR}/{sh}.json'))['meta']['pivot']['y']*768)}
    if EVS: FOOT={768:round(json.load(open(f'{DIR}/{sh}.json'))['meta']['pivot']['y']*768)}
    for k in fr:
        r=at[str(k)]; f=im[r['y']:r['y']+r['h'],r['x']:r['x']+r['w']].copy(); f=f[:,::-1].copy() if WHO=='briefkees' and sh=='block' else f; N=r['w']; b=body(f); ys,xs=np.where(b)
        if EVS:                                                                                    # white left between bow and string, flashes in front of a fist
            n,l,s,_=cv2.connectedComponentsWithStats(((f[...,:3].min(2)>238)&(f[...,3]>20)).astype('uint8'))
            for q in range(1,n):
                if s[q,4]>60 and WHO=='evshunt' and (f[...,3][cv2.dilate((l==q).astype('uint8'),np.ones((19,19),'uint8'))>0]<20).mean()>.09 and not (lambda z:((z[:,0].astype(int)-z[:,1]>50)&(z[:,3]>20)).mean()>.04)(f[cv2.dilate((l==q).astype('uint8'),np.ones((19,19),'uint8'))>0]): f[cv2.dilate((l==q).astype('uint8'),np.ones((3,3),'uint8'))>0,3]=0
            if WHO=='evshunt':                                                                     # and the flat grey it is filled with elsewhere
                c=f[...,:3].astype(int); n,l,s,_=cv2.connectedComponentsWithStats(((c.max(2)-c.min(2)<14)&(c.min(2)>132)&(c.max(2)<185)&(f[...,3]>20)).astype('uint8'),connectivity=4); bow=(c[...,2]>190)&(c[...,0]<90)&(c[...,1]>110)&(f[...,3]>20)
                for q in range(1,n):
                    if s[q,4]>50 and c[l==q].std(0).max()<9:
                        ring=cv2.dilate((l==q).astype('uint8'),np.ones((15,15),'uint8'))>0
                        if bow[ring].mean()>.05: f[cv2.dilate((l==q).astype('uint8'),np.ones((3,3),'uint8'))>0,3]=0
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); f[l!=1+np.argmax(s[1:,4])]=0; b=body(f); ys,xs=np.where(b)
        if KEEN:                                                                                   # the grey between bow and string, dust at his feet, drawn weapons and flashes beside him
            c=f[...,:3].astype(int)
            if WHO=='keenhunt':
                n,l,s,_=cv2.connectedComponentsWithStats(((np.abs(c-(188,188,190)).max(2)<17)&(c.max(2)-c.min(2)<14)&(f[...,3]>20)).astype('uint8'),connectivity=4)
                for q in range(1,n):
                    if s[q,4]>45: f[cv2.dilate((l==q).astype('uint8'),np.ones((3,3),'uint8'))>0,3]=0
            if WHO=='keenban' and sh=='jump' and k>41: f[(c.min(2)>150)&(np.arange(N)[:,None]>ys.max()-N*.09),3]=0
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); big=1+np.argmax(s[1:,4])
            for q in range(1,n):
                if q!=big and not(WHO=='keenhunt' and sh in('shoot','volley','guardk','walk') and s[q,4]>25): f[l==q]=0
            b=body(f); ys,xs=np.where(b)
        if WHO=='iamkaos':                                                                         # her orb floats beside her and stays, except when she is thrown
            if sh=='wall' or sh=='knock' and k<32: n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); f[l!=1+np.argmax(s[1:,4])]=0
        elif not OLD and not EVS and not KEEN and (sh in('wall','jump','roll','getup') or sh=='knock'):                      # bright loose bits: dust and flashes
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); main=l[ys[len(ys)//2],xs[len(xs)//2]]
            for q in range(1,n):
                if q!=main and (s[q,4]<60 or f[...,:3][l==q].min(1).mean()>95 or k<=KNOCK and sh=='knock' and s[q,4]<900): f[l==q]=0
        if sh=='blow' and k>=22:                                                                  # his breath is drawn by the game, as fire
            f[cv2.dilate(cv2.morphologyEx(((f[...,:3].min(2)>205)&(f[...,3]>40)).astype('uint8'),cv2.MORPH_OPEN,np.ones((5,5),'uint8')),np.ones((13,13),'uint8'))>0,3]=0
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8'))
            for q in range(1,n):
                if s[q,4]<2500: f[l==q]=0
        if WHO=='cod1eh' and sh in('run','roll','flip','izuna','jump') or WHO=='jeth' and sh in('roll','airs','scoop','run','run','roll','flip','izuna','jump') or WHO=='cragg' and sh!='strain' or WHO in('craggex','briefkees'):                           # white holes left by the background removal
            n,l,s,_=cv2.connectedComponentsWithStats(((f[...,:3].min(2)>225)&(f[...,3]>150)).astype('uint8'))
            for q in range(1,n):
                if s[q,4]>45: f[cv2.dilate((l==q).astype('uint8'),np.ones((5,5),'uint8'))>0,3]=0
        if OLD and ((sh=='knock' and k>KNOCK) or sh in('punch','wall')):                                    # loose white dust blobs
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); f[l!=l[ys[len(ys)//2],xs[len(xs)//2]]]=0
        if BOSS and sh=='icicle' and k<20:                                                             # paper between his raised arms
            n,l,s,cn=cv2.connectedComponentsWithStats(((f[...,:3].min(2)>225)&(f[...,3]>150)).astype('uint8'))
            for q in range(1,n):
                if s[q,4]>30 and cn[q][1]<ys.min()+N*.16: f[cv2.dilate((l==q).astype('uint8'),np.ones((5,5),'uint8'))>0,3]=0
        if WHO in('sjo','jeth') or BOSS and sh!='blade':                                                                             # specks left of flashes that were drawn in
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); f[l!=1+np.argmax(s[1:,4])]=0
        if WHO=='craggex' and (sh!='rip' or k>51) or WHO=='cragg' and sh!='strain' or WHO=='briefkees':
            n,l,s,_=cv2.connectedComponentsWithStats((f[...,3]>20).astype('uint8')); f[l!=1+np.argmax(s[1:,4])]=0
        if clip=='air' and not BOSS and WHO not in('sjo','jeth','craggex','briefkees','iamkaos'):                                             # landing dust doesn't belong in the air
            low=(f[...,:3].min(2)>120)&(np.arange(N)[:,None]>bot-N*.09); f[low]=0
        e=np.minimum(np.arange(N),np.arange(N)[::-1]); e=np.clip(np.minimum(e[None],e[:,None])/(8 if WHO.startswith('cragg') or WHO=='briefkees' else 40),0,1)
        if (not EVS or WHO=='ironhide') and sh not in BIG: f[...,3]=(f[...,3]*e).astype('uint8')   # nothing ends in a hard cut
        bot=np.percentile(ys,99.8); foot=xs[ys>bot-N*.05]; L.append([f,N,xs.mean(),(foot.min()+foot.max())/2,bot])
    for i,(f,N,mid,feet,bot) in enumerate(L):
        q=N/2 if WHO!='ironhide' else N*.433; q=MIDDLE.get(C[clip][0],q); x={'cell':q,'mid':mid,'feet':feet,'clip':np.mean([l[2] for l in L]),'blend':L[0][2]+(q-L[0][2])*min(1,i/6)}[ax]
        y=FOOT[N] if ay=='ground' else bot
        if clip=='rising' and fr[i]<11: y=FOOT[N]
        a=f[...,3]; ys,xs=np.where(a>8); x0,x1,y0,y1=max(0,xs.min()-4),min(N,xs.max()+5),max(0,ys.min()-4),min(N,ys.max()+5)
        c=f[y0:y1,x0:x1]; s=PPU/NAT[N]*SIZE; al=c[...,3]
        if (sh,fr[i]) in same: same[(sh,fr[i])].append((clip,i,(x-x0)*s,(y-y0)*s)); continue
        same[(sh,fr[i])]=[(clip,i,(x-x0)*s,(y-y0)*s)]
        key=f'{CACHE}/{sh}_{fr[i]}_{round(s*1000)}'
        if os.path.exists(key+'.png') and os.path.getmtime(key+'.png')>os.path.getmtime(f'{DIR}/{sh}.png'): b=cv2.imread(key+'.png',-1)
        else: b=None
        if b is not None and b.shape[:2]==(round((y1-y0)*s),round((x1-x0)*s)): items.append((b,(sh,fr[i]))); continue
        # colour bleeds out under the transparent edge, so nothing gets a fringe
        solid=(al>200).astype('uint8'); _,lab=cv2.distanceTransformWithLabels(1-solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        yy,xx=np.where(solid>0); lut=np.zeros(lab.max()+1,int); lut[lab[yy,xx]]=np.arange(len(yy)); src=lut[lab]; rgb=c[...,:3].copy(); lo=al<=120; rgb[lo]=c[...,:3][yy[src],xx[src]][lo]
        w,h=round((x1-x0)*s),round((y1-y0)*s); big=cv2.resize(up(rgb[...,::-1]) if N<1536 and s>.9 and (not EVS or WHO=='ironhide') else rgb[...,::-1],(w,h),interpolation=cv2.INTER_AREA)[...,::-1]
        A=cv2.resize(cv2.GaussianBlur(al,(3,3),.7).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/255; A=np.clip((A-.5)*1.5+.46,0,1)
        if WHO=='sjo': k=np.clip((big.min(2,keepdims=True)/255.-.5)/.4,0,1); big=(big*(1-.27*k)).astype('uint8')   # cream trousers would burn out in the street light
        if BOSS: k=np.clip((big.min(2,keepdims=True)/255.-.5)/.4,0,1); big=(big*(1-.17*k)).astype('uint8')            # white cloth keeps its folds in the light
        if WHO=='jeth' or KEEN: v=(big/255.)**(1.1 if WHO=='keentitan' else 1.3); g=v.mean(2,keepdims=True); big=(np.clip(g+(v-g)*1.15,0,1)*255).astype('uint8')          # earthy half-tones go pale in the street light
        out=np.dstack([big,(A*255).astype('uint8')]); cv2.imwrite(key+'.png',out); items.append((out,(sh,fr[i])))
    meta[clip]=[None]*len(L); print(clip,len(L),flush=True)
if WHO=='iamkaos':                                                  # the light blue and pink of her flag would go white in the street light
    for n,(f,k) in enumerate(items):
        c=f[...,:3].astype(np.float32)/255; hi=c.max(2,keepdims=True); d=hi-c; s=d.max(2,keepdims=True); cool=(c[...,0:1]>=c[...,1:2]) # pink and blue both have more blue than green; gold and skin do not
        w=np.clip((hi-.5)/.15,0,1)*np.clip((s-.035)/.05,0,1)*cool; g=np.minimum(2.3,.62/np.maximum(s,.01)); c=c*(1-w)+np.clip((hi-d*np.maximum(g,1))*.94,0,1)*w; items[n]=(np.dstack([(c*255).astype('uint8'),f[...,3]]),k)
# shelves, tallest first
P=4096; items.sort(key=lambda t:-t[0].shape[0]); pages=[]; X=Y=SH=0; pg=None; turns=[]
if EVS: sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from evs_text import turned
for f,k in items:
    h,w=f.shape[:2]
    if pg is None or X+w+4>P:
        if pg is not None: X=0; Y+=SH+4
        SH=h
    if pg is None or Y+h>P-(250 if EVS else 0): pg=np.zeros((P,P,4),'uint8'); pages.append(pg); X=Y=0; SH=h
    pg[Y:Y+h,X:X+w]=f; 
    t=turned(f,WHO=='ironhide') if EVS else None
    if t: turns.append((len(pages)-1,t,[(c,i) for c,i,_,_ in same[k]]))
    elif EVS: print('no letters',k)
    for c,i,ax,ay in same[k]: meta[c][i]=[len(pages)-1,X,Y,w,h,round(ax,1),round(ay,1)]
    X+=w+4; used=Y+SH+(250 if EVS else 0)
for n in range(len(pages)):                                         # turned letters go into the gaps of the same page
    full=np.zeros((P,P),'uint8')                                   # whole rectangles are taken, also their empty corners
    for M in meta.values():
        for m in M:
            if m and m[0]==n: full[m[2]:m[2]+m[4],m[1]:m[1]+m[3]]=1
    if n==len(pages)-1: full[(used+3)//4*4:]=1
    for pn,(t,tx,ty),who in turns:
        if pn!=n: continue
        h,w=t.shape[:2]; I=cv2.integral(full); d=I[h+6:,w+6:]-I[:-h-6,w+6:]-I[h+6:,:-w-6]+I[:-h-6,:-w-6]; at=np.argmax((d==0).ravel())
        yy,xx=divmod(int(at),d.shape[1]); assert d[yy,xx]==0,'no room'; yy+=3; xx+=3; pages[n][yy:yy+h,xx:xx+w]=t; full[yy-2:yy+h+2,xx-2:xx+w+2]=1
        for c,i in who: meta[c][i]+=[xx,yy,w,h,tx,ty]
for n,p in enumerate(pages):
    if n==len(pages)-1: p=p[:(used+3)//4*4]
    cv2.imwrite(O+f'{WHO}{n}.webp',p,[cv2.IMWRITE_WEBP_QUALITY,86]); print('page',n,p.shape,os.path.getsize(O+f'{WHO}{n}.webp')//1024,'KB')
json.dump({'ppu':PPU,'pages':len(pages),'h':[4096]*(len(pages)-1)+[(used+3)//4*4],'clips':meta},open(f'src/assets/hd/{WHO}.json','w'),separators=(',',':'))

if len(sys.argv)>2:                                                 # proof sheet: every frame at a common foot line
    S=150; cols=20; L=[(c,i,m) for c,M in meta.items() for i,m in enumerate(M)]; W=np.full((S*((len(L)+cols-1)//cols),S*cols,3),(130,112,104),'uint8')
    for n,(c,i,(p,X,Y,w,h,ax,ay,*_)) in enumerate(L):
        q=.19*(1 if SIZE==1 else 1); f=pages[p][Y:Y+h,X:X+w]; f=cv2.resize(f,(max(1,int(w*q)),max(1,int(h*q))),interpolation=cv2.INTER_AREA); ox=n%cols*S+S//2-int(ax*q); oy=n//cols*S+S-22-int(ay*q)
        for yy in range(f.shape[0]):
            for_x0=max(0,-ox); Yy=oy+yy
            if 0<=Yy<W.shape[0]:
                x1=min(f.shape[1],W.shape[1]-ox); al=f[yy,for_x0:x1,3:]/255.; W[Yy,ox+for_x0:ox+x1]=W[Yy,ox+for_x0:ox+x1]*(1-al)+f[yy,for_x0:x1,:3]*al
        cv2.putText(W,f'{c}{i}',(n%cols*S+3,n//cols*S+12),0,.38,(0,255,255),1)
    cv2.imwrite(sys.argv[2],W)
