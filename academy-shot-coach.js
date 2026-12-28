// Academy-only observations of the real engine. No modifications to physics,
// attack buffering, scoring, normal minigames or user saves.
export const newShotCoach=()=>({tick:0,jumped:false,firstWindow:null,lastWindow:null,lastInput:null});
export function observeShot(coach,state,probe){
 if(state===1){coach.jumped=true;if(probe===0){coach.firstWindow??=coach.tick;coach.lastWindow=coach.tick}}
}
export function recordShotInput(coach,state,direction,probe){
 coach.lastInput={tick:coach.tick,state,direction,probe,previousWindow:coach.lastWindow};
}
export function shotFailure(coach,target,shotStarted,actual){
 if(shotStarted&&actual!==target)return 'wrong';
 const a=coach.lastInput;
 if(!coach.jumped)return a?'ground':'noJump';
 if(!a)return 'noAttack';
 if(a.direction!==target)return 'wrong';
 if(coach.firstWindow!==null&&a.tick<coach.firstWindow)return 'early';
 if(a.probe!==0&&a.previousWindow!==null&&a.tick>a.previousWindow)return 'late';
 if(coach.firstWindow===null)return 'noWindow';
 if(a.state!==1)return 'ground';
 return 'retry';
}
const COPY={
 ko:{start:'자, 이번엔 점프 공격이오! 화면에 ‘지금 점프’가 뜨면 점프하소.\n공중에서 초록색 공격 표시가 뜰 때 지정 방향과 공격을 함께 누르는 거요.',noJump:'점프하지 않아 공을 놓쳤소.\n‘지금 점프’ 표시에 맞춰 점프하고 초록색 표시를 기다리소.',ground:'지상에서 공격했소.\n먼저 점프해 공중에 뜬 다음 지정 방향과 공격을 함께 누르소.',noAttack:'점프는 했는데 공격 입력이 없었소.\n초록색 공격 표시가 뜨는 순간 지정 방향과 공격을 함께 누르소.',early:'공격을 너무 일찍 눌렀소.\n점프한 다음 초록색 표시가 뜰 때까지 기다렸다가 공격하소.',late:'공격 가능한 순간이 지난 뒤에 눌렀소.\n다음번에는 초록색 표시가 뜨자마자 공격하소.',wrong:'공격 방향이 표적과 달랐소.\n점프한 뒤 점프 키를 놓고 지정된 방향과 공격을 함께 누르소.',wrongUp:'공격 방향이 표적과 달랐소.\n위 방향을 유지한 채 공격 버튼을 누르소.',noWindow:'이번 점프에서는 공을 칠 수 있는 순간이 없었소.\n공 아래에서 ‘지금 점프’ 표시에 맞춰 점프하고 초록색 표시를 확인하소.',retry:'공이 공격 범위에 들어왔을 때 제대로 맞히지 못했소.\n초록색 표시에서 지정 방향을 유지한 채 공격을 누르소.',jump:'지금 점프',wait:'공중에서 초록색 표시 대기',attack:'지금 공격',ready:'점프 준비',release:'점프 키를 놓은 뒤',hold:'위 방향을 유지하며',then:'점프',target:'정답 방향',actual:'입력 방향',none:'방향 없음'},
 en:{start:'Time for a jump shot! Jump when the JUMP NOW cue appears.\nWhen the attack cue turns green, hold the indicated direction and press attack.',noJump:'You missed without jumping.\nJump on JUMP NOW and wait for the green cue.',ground:'You attacked on the ground.\nJump first, then hold the indicated direction and attack while airborne.',noAttack:'You jumped, but did not attack.\nPress the indicated direction and attack as the cue turns green.',early:'You attacked too early.\nAfter jumping, wait for the green cue, then attack.',late:'You attacked after the valid window.\nNext time, attack as soon as the cue turns green.',wrong:'Your attack direction did not match the target.\nRelease jump, then hold the indicated direction and attack.',wrongUp:'Your attack direction did not match the target.\nHold up and press attack while airborne.',noWindow:'There was no valid attack window during this jump.\nStay under the ball, jump on JUMP NOW, and watch for the green cue.',retry:'You missed the ball in its attack window.\nOn green, hold the indicated direction and press attack.',jump:'JUMP NOW',wait:'Airborne: wait for green',attack:'ATTACK NOW',ready:'Get ready to jump',release:'release jump, then',hold:'hold up, then',then:'Jump',target:'Target',actual:'Input',none:'No direction'},
 ja:{start:'ジャンプ攻撃だ！「今ジャンプ」の表示でジャンプ。\n緑の攻撃表示が出たら、指定方向を押しながら攻撃しよう。',noJump:'ジャンプせずにボールを逃したね。\n「今ジャンプ」の表示でジャンプし、緑の表示を待とう。',ground:'地上で攻撃したね。\nまずジャンプして、空中で指定方向と攻撃を押そう。',noAttack:'ジャンプはできたけれど攻撃していないね。\n緑の表示が出たら指定方向と攻撃を同時に押そう。',early:'攻撃が早すぎたね。\nジャンプして緑の表示が出るまで待とう。',late:'攻撃できるタイミングを過ぎていたよ。\n次は緑の表示が出た瞬間に攻撃しよう。',wrong:'目標と攻撃方向が違ったよ。\nジャンプキーを離し、指定方向と攻撃を同時に押そう。',wrongUp:'目標と攻撃方向が違ったよ。\n上を押しながら空中で攻撃しよう。',noWindow:'今回のジャンプでは攻撃できる瞬間がなかったよ。\nボールの下で「今ジャンプ」の表示でジャンプし、緑の表示を見よう。',retry:'攻撃のタイミングでボールを捉えられなかったよ。\n緑の表示で指定方向を押しながら攻撃しよう。',jump:'今ジャンプ',wait:'空中で緑の表示を待つ',attack:'今攻撃',ready:'ジャンプ準備',release:'ジャンプを離して',hold:'上を押し続けて',then:'ジャンプ',target:'目標方向',actual:'入力方向',none:'方向なし'},
 'zh-Hans':{start:'来练跳跃扣球！出现“现在跳跃”时跳起。\n空中出现绿色攻击提示时，按住指定方向并按攻击。',noJump:'没有跳起，所以错过了球。\n出现“现在跳跃”时跳起，等待绿色提示。',ground:'你在地面攻击了。\n先跳起，再在空中同时按指定方向和攻击。',noAttack:'跳起了，但没有攻击。\n绿色提示一出现就同时按指定方向和攻击。',early:'攻击按得太早了。\n跳起后等绿色提示出现再攻击。',late:'已经错过攻击时机了。\n下次绿色提示出现就马上攻击。',wrong:'攻击方向与目标不符。\n松开跳跃键，再同时按指定方向和攻击。',wrongUp:'攻击方向与目标不符。\n在空中按住上方向并攻击。',noWindow:'这次跳跃没有有效攻击时机。\n站在球下方，出现“现在跳跃”时跳起，观察绿色提示。',retry:'没能在攻击范围内击中球。\n绿色提示出现时，按住指定方向并攻击。',jump:'现在跳跃',wait:'空中等待绿色提示',attack:'现在攻击',ready:'准备跳跃',release:'松开跳跃后',hold:'按住上方向',then:'跳跃',target:'目标方向',actual:'输入方向',none:'无方向'},
 'zh-Hant':{start:'來練跳躍扣球！出現「現在跳躍」時跳起。\n空中出現綠色攻擊提示時，按住指定方向並按攻擊。',noJump:'沒有跳起，所以錯過了球。\n出現「現在跳躍」時跳起，等待綠色提示。',ground:'你在地面攻擊了。\n先跳起，再在空中同時按指定方向和攻擊。',noAttack:'跳起了，但沒有攻擊。\n綠色提示一出現就同時按指定方向和攻擊。',early:'攻擊按得太早了。\n跳起後等綠色提示出現再攻擊。',late:'已經錯過攻擊時機了。\n下次綠色提示出現就馬上攻擊。',wrong:'攻擊方向與目標不符。\n鬆開跳躍鍵，再同時按指定方向和攻擊。',wrongUp:'攻擊方向與目標不符。\n在空中按住上方向並攻擊。',noWindow:'這次跳躍沒有有效攻擊時機。\n站在球下方，出現「現在跳躍」時跳起，觀察綠色提示。',retry:'沒能在攻擊範圍內擊中球。\n綠色提示出現時，按住指定方向並攻擊。',jump:'現在跳躍',wait:'空中等待綠色提示',attack:'現在攻擊',ready:'準備跳躍',release:'鬆開跳躍後',hold:'按住上方向',then:'跳躍',target:'目標方向',actual:'輸入方向',none:'無方向'}
};
export const shotCoachCopy=locale=>COPY[locale]||COPY.en;
const arrow=d=>({1:'←',2:'→',4:'↑',8:'↓'})[d]||null;
export function shotCoachLine(locale,reason,target,actual=null){
 const c=shotCoachCopy(locale);
 const base=c[reason==='wrong'&&target===4?'wrongUp':reason]||c.retry;
 return reason==='wrong'?base+'\n'+c.target+' '+(arrow(target)||c.none)+' · '+c.actual+' '+(arrow(actual)||c.none):base;
}
export function shotCoachKeys(locale,target,keys){
 const c=shotCoachCopy(locale);
 return c.then+' '+keys.jump+' → '+(target===4?c.hold:c.release)+' '+keys.direction+' + '+keys.attack;
}
export function shotLiveCue(locale,live,airborne,probe,keys){
 const c=shotCoachCopy(locale);
 const command=keys.direction+' + '+keys.attack;
 return !live?c.ready+' · '+keys.jump+' → '+command:!airborne?c.jump+' · '+keys.jump+' → '+command:probe===0?c.attack+'! · '+command:c.wait+' · '+command;
}
