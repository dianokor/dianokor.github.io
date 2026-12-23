{
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const t = pair => pair[root.lang === 'ko' ? 1 : 0];   // [영어, 한국어]
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const press = (box, value) => { for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(value))); };
  const WRITEUPS = 'https://github.com/dianokor/write-up/tree/master/2026/sherlockd_quals/';

  /* 구역마다 맨 위에 그 화면을 만든 명령이 있다. 화면이 바뀌면 명령도 다시 입력된다. */
  const lines = {};
  for (const b of document.querySelectorAll('.cl')) {
    const l = lines[b.id.slice(3)] = { b, code: b.querySelector('code'), text: '', on: false };
    b.onclick = () => { cmd.value = l.text; cmd.focus(); };
  }
  function say(id, text) {
    const l = lines[id];
    l.text = text; l.b.setAttribute('aria-label', t(['Edit command: ', '명령 고치기: ']) + text);
    if (!l.on) return;
    clearInterval(l.timer);
    if (Dust.still) { l.code.textContent = text; return; }
    const old = l.code.textContent;
    let n = 0;
    while (n < old.length && old[n] === text[n]) n++;      // 같은 앞부분은 그대로 둔다
    l.code.textContent = text.slice(0, n);
    l.timer = setInterval(() => { l.code.textContent = text.slice(0, ++n); if (n >= text.length) clearInterval(l.timer); }, 38);
  }

  /* 첫 화면: write 명령으로 글자를 바꿀 수 있다 */
  const NAME = 'di4n0';
  let word = NAME;
  const hero = document.querySelector('[data-scene=word]');
  Dust.add(hero, () => ({ text: word }));

  /* 주요 실적: 최근 것부터. 고르면 입자가 그 말을 쓴다. */
  const WORK = {
    ctf:   ['2nd', '2026', ["2nd, Sherlock'd CTF 2026 online qualifier", "Sherlock'd CTF 2026 온라인 예선 2위"], ['38 challenges and 3,685 points with my own AI harness.', 'AI 하네스로 38문제를 풀어 3,685점을 얻었습니다.']],
    harness: ['Harness', '2026', ['Self-built AI harness and orchestration', 'AI 하네스와 오케스트레이션 구축'], ['Sorts challenges, assigns agents, solves in isolated containers and verifies the answers. Built for CTFs.', '문제 분류, 에이전트 배치, 격리 환경 풀이, 답 검증을 처리하는 하네스를 만들어 CTF에 썼습니다.']],
    oscp:  ['OSCP+', '2026', ['OSCP+ and OSCP', 'OSCP+, OSCP 취득'], ['A timed hands-on exam: break into servers and an Active Directory environment.', '제한 시간 안에 서버와 AD 환경에 침투해야 하는 실기 시험입니다.']],
    pentest: ['Pentest', '2026', ['Penetration test highlights', '침투테스트 주요 사례'], ['Bypassed a WAF with HTTP request smuggling and turned an SQL injection into OS commands on the DB server. Found a path from a regular account to admin rights on the domain controllers. Stole and forged login tokens, using test accounts.', 'HTTP Request Smuggling으로 WAF를 우회하고 SQL Injection으로 DB 서버에서 운영체제 명령을 실행했습니다. 일반 계정에서 도메인 컨트롤러 관리자 권한을 얻는 경로를 찾았고, 점검용 계정의 로그인 토큰 탈취와 위조에도 성공했습니다.']],
    vuln:  ['0-day', '2023', ['New vulnerability, KISA bounty (KVE-2023-5049, undisclosed)', '신규 취약점 발견, KISA 신고포상 (KVE-2023-5049, 비공개)'], ["Reported a new flaw to KISA, Korea's internet security agency, and received a bounty. The product and details are not public.", '신규 취약점을 찾아 KISA에 신고하고 포상을 받았습니다. 제품과 취약점 내용은 비공개입니다.']],
    app:   ['Frida', '2021', ['Bypassing mobile app protection', '모바일 앱 보안솔루션 우회 연구'], ['Recovered libraries and DEX files the app deletes at runtime, traced the detection logic and bypassed it with Frida.', '실행 중에 삭제되는 라이브러리와 DEX를 추출해 탐지 로직을 분석하고 Frida로 우회했습니다. 세미나에서 발표했습니다.']],
    group: ['Group', '2019', ['Scenario pentest of a corporate group', '대기업 그룹 시나리오 침투테스트'], ['20+ affiliates in nine months. In through wireless, malicious mail and public web, and past NAC. A separate AD engagement ended with an admin account.', '계열사 20여 곳을 9개월 동안 진단했습니다. 무선 AP, 악성메일, 외부 웹으로 침투하며 NAC를 우회했고, 별도로 진행한 AD 모의침투에서 관리자 계정을 확보했습니다.']]
  };
  const FETCH = [
    [['Scope', '분야'], ['Web, mobile, internal network and AD, wireless, source code, AI services', '웹, 모바일 앱, 내부망과 AD, 무선망, 소스코드, AI 서비스']],
    [['Since', '시작'], ['2016', '2016년']],
    [['Projects', '참여'], ['96 in public sector, finance, telecom and platforms', '공공, 금융, 통신, 플랫폼 등 96건']],
    [['Certs', '자격'], ['OSCP+, OSCP, Engineer Information Security', 'OSCP+, OSCP, 정보보안기사']],
    [['Harness', '하네스'], ['Self-built AI harness and agent orchestration', '직접 구축한 AI 하네스, 오케스트레이션']],
    [['Now', '현재'], ['Freelance (own business), builds ZEROTH RED+', '프리랜서(개인사업), ZEROTH RED+ 개발']],
    [['Email', '이메일'], ['diano.kor@gmail.com', 'diano.kor@gmail.com'], 'mailto:diano.kor@gmail.com']
  ];
  const MID = [
    [['Chained intrusion', '취약점 연계 침투'], ['From a heap dump open without login to database credentials, a domain account and internal systems.', '인증 없이 열린 힙 덤프에서 DB 접속 정보를 찾고, DB에 저장된 도메인 계정으로 내부 시스템까지 접근했습니다.']],
    [['Remote code to root', '원격 코드 실행에서 root까지'], ['Java deserialization and template injection, then privilege escalation to root.', 'Java 역직렬화와 템플릿 인젝션으로 명령을 실행하고 root 권한을 얻었습니다.']],
    [['Exposed server files to database credentials', '서버 파일 노출에서 DB 접속 정보까지'], ['Got around an extension filter to download config and class files, then decrypted the database credentials.', '확장자 차단을 우회해 설정 파일과 클래스를 내려받고, 암호화된 DB 접속 정보를 복호화했습니다.']],
    [['High-impact findings', '중대 취약점'], ['Payment tampering, unpaid access to paid content, and server compromise.', '결제 조작, 유료 콘텐츠 무단 이용, 서버 침투가 가능한 취약점을 찾아 조치를 지원했습니다.']],
    [['ZEROTH RED+', 'ZEROTH RED+ 개발'], ['A tool for penetration testing and source code review by ethical hackers and AI.', '화이트해커와 AI가 함께 침투테스트와 소스코드 진단을 수행하는 도구입니다.'], 'https://defendio.kr/zeroth/'],
    [['Year-round testing', '연간 모의해킹'], ['About 200 telecom services, then a platform company every year since 2022.', '통신사 서비스 약 200개를 진단했고, 2022년부터는 플랫폼 기업의 연간 모의해킹을 맡고 있습니다.']],
    [['Financial services', '금융권 진단'], ['Web and app testing for banks, card issuers, insurers and payment companies.', '은행, 카드, 보험, 결제 서비스의 웹과 앱, 전자금융기반시설을 진단했습니다.']]
  ];
  let pickd = Object.keys(WORK)[0];
  const bestSlot = document.querySelector('[data-scene=best]');
  function setWork(id) {
    pickd = id; press($('recs'), id); say('work', 'work ' + id); Dust.refresh(bestSlot);
  }
  function drawWork() {
    $('fetch').replaceChildren(...FETCH.flatMap(([k, v, u]) => [el('dt', { textContent: t(k) }), el('dd', {}, u ? el('a', { href: u, textContent: t(v) }) : t(v))]));
    $('recs').replaceChildren(...Object.entries(WORK).map(([id, w]) => {
      const pick = () => { if (pickd !== id) setWork(id); };
      const b = el('button', { type: 'button', onclick: pick, onfocus: pick, onpointerenter: e => { if (e.pointerType === 'mouse') pick(); } },
        el('b', { textContent: t(w[2]) }), el('time', { textContent: w[1] }), el('span', { textContent: t(w[3]) }));
      b.dataset.v = id; return b;
    }));
    $('mid').replaceChildren(...MID.map(([k, v, u]) => el('li', {}, el('b', {}, u ? el('a', { href: u, textContent: t(k) }) : t(k)), t(v))), el('li', { textContent: t(['Some of the 2026 projects were team engagements.', '2026년 프로젝트 가운데 일부는 팀으로 수행했습니다.']) }));
    setWork(pickd);
  }
  Dust.add(bestSlot, () => ({ text: WORK[pickd][0] }));

  const wide = matchMedia('(min-width:761px)');

  /* 공개 취약점 분석 */
  const CVES = {
    '2017-10271': ['Oracle WebLogic', "WebLogic's wls-wsat component deserializes XML from the request, so commands run without a login.", 'WebLogic의 wls-wsat 컴포넌트가 요청의 XML을 역직렬화해 로그인 없이 명령을 실행할 수 있습니다.'],
    '2017-12615': ['Apache Tomcat', 'If HTTP PUT is enabled on Tomcat for Windows, an attacker can upload a JSP file and run it.', 'Windows용 Tomcat에서 PUT 요청이 허용돼 있으면 JSP 파일을 올려 실행할 수 있습니다.'],
    '2017-8464': ['Windows LNK', 'Displaying the icon of a crafted shortcut (.LNK) file is enough to run code.', '조작된 바로가기(.LNK) 파일은 아이콘이 표시되기만 해도 코드가 실행됩니다.'],
    '2017-0781': ['BlueBorne', "Memory corruption in Android's Bluetooth stack allows code execution without pairing.", '안드로이드 블루투스 스택의 메모리 손상 취약점으로 페어링 없이 코드를 실행할 수 있습니다.'],
    '2016-5195': ['Dirty COW', 'A copy-on-write race in the Linux kernel lets a normal user become root.', '리눅스 커널 Copy-on-Write(COW) 처리의 레이스 컨디션으로 일반 사용자가 root 권한을 얻을 수 있습니다.'],
    '2017-1000405': ['Huge Dirty COW', 'The Dirty COW patch missed huge pages, so read-only memory could be written again.', 'Dirty COW 패치에 huge page 처리가 빠져 있어 읽기 전용 메모리에 다시 쓸 수 있었습니다.']
  };
  // 취약점의 원인이 드러나는 줄. 공개된 원본에서 핵심만 줄여 옮겼고, 배열의 숫자는 강조할 줄 번호다.
  const CODE = {
    '2017-10271': ['HTTP', [4], ['POST /wls-wsat/CoordinatorPortType HTTP/1.1', '', '<work:WorkContext>', '  <java class="java.beans.XMLDecoder">']],
    '2017-12615': ['conf/web.xml', [2], ['<param-name>readonly</param-name>', '<param-value>false</param-value>', '', 'PUT /1.jsp/ HTTP/1.1']],
    '2017-8464': ['sample.lnk', [4], ['LinkTargetIDList', '  My Computer > Control Panel > sample.cpl', 'ExtraData', '  SpecialFolderDataBlock = Control Panel']],
    '2017-0781': ['stack/bnep/bnep_main.c', [3, 4], ['p_bcb->p_pending_data =', '    (BT_HDR *)osi_malloc(rem_len);', 'memcpy((UINT8 *)(p_bcb->p_pending_data + 1),', '       p, rem_len);']],
    '2016-5195': ['/proc/self/mem', [2, 5], ['// thread 1', 'madvise(map, 100, MADV_DONTNEED);', '// thread 2', 'lseek(f, (uintptr_t) map, SEEK_SET);', 'write(f, str, strlen(str));']],
    '2017-1000405': ['mm/huge_memory.c', [4], ['static void touch_pmd(...)', '{', '    pmd_t _pmd;', '    _pmd = pmd_mkyoung(pmd_mkdirty(*pmd));']]
  };
  let cve = '2017-10271';
  const cveSlot = document.querySelector('[data-scene=cve]');
  for (const id in CVES) { const b = el('button', { type: 'button', textContent: CVES[id][0], onclick: () => setCve(id) }); b.dataset.v = id; $('cves').append(b); }
  function setCve(id) {
    cve = id; press($('cves'), id);
    $('cve-note').replaceChildren(el('b', { textContent: 'CVE-' + id }), CVES[id][root.lang === 'ko' ? 2 : 1]);
    const [file, marks, src] = CODE[id];
    $('cve-code').setAttribute('aria-label', file);
    $('cve-code').replaceChildren(el('b', { textContent: file }), ...src.map((line, i) => {
      const s = el('span', { className: marks.includes(i + 1) ? 'hit' : line.startsWith('//') ? 'rem' : '', textContent: line || ' ' });
      s.style.setProperty('--n', i); return s;
    }));
    say('research', 'cve ' + id);
    Dust.refresh(cveSlot);
  }
  Dust.add(cveSlot, () => ({ text: (wide.matches ? 'CVE-' : '') + cve }));

  /* CTF 풀이 기록 */
  const plot = $('plot'), tip = $('tip'), START = 13.5 * 60, END = 25.5 * 60;
  const count = {};
  for (const s of SOLVES) count[s.c] = (count[s.c] || 0) + 1;
  const cats = Object.keys(count).sort((a, b) => count[b] - count[a]);
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  let cat = 'all', sel = null;
  for (const c of cats) {
    const lane = el('div', { className: 'lane' });
    for (const s of SOLVES.filter(s => s.c === c)) {
      s.el = s.u ? el('a', { href: WRITEUPS + s.u }) : el('span', { tabIndex: 0 });
      s.el.className = 'dot';
      s.el.style.setProperty('--d', (7 + 13 * Math.sqrt(s.p / 474)).toFixed(1) + 'px');
      s.el.addEventListener('focus', () => show(s));
      s.el.addEventListener('blur', () => show(null));
      // 손가락으로는 처음 누를 때 설명을, 다시 누를 때 풀이를 연다.
      s.el.addEventListener('pointerdown', e => { s.ready = e.pointerType !== 'touch' || sel === s; });
      s.el.addEventListener('click', e => { if (e.detail && !s.ready) { e.preventDefault(); show(s); } });
      lane.append(s.el);
    }
    plot.insertBefore(el('div', { className: 'row' }, el('span', { textContent: c }), lane), tip);
  }
  const axis = el('div', { className: 'axis' });
  for (let h = 14; h <= 24; h += 2) { const s = el('span', { textContent: clock(h * 60) }); s.style.left = (h * 60 - START) / (END - START) * 100 + '%'; axis.append(s); }
  plot.insertBefore(axis, tip);
  function layPlot() {
    for (const c of cats) {
      const list = SOLVES.filter(s => s.c === c), lane = list[0].el.parentNode, w = lane.clientWidth, taken = [];
      for (const s of list) {
        const px = (s.m - START) / (END - START) * w;
        // 비슷한 시각에 푼 문제는 위아래로 벌린다.
        const free = [0, -13, 13, -22, 22].find(o => !taken.some(q => Math.abs(q.px - px) < 17 && q.o === o)) ?? 0;
        taken.push({ px, o: free });
        s.el.style.left = px + 'px'; s.el.style.top = `calc(50% + ${free}px)`;
        s.x = lane.offsetLeft + px; s.y = lane.parentNode.offsetTop + lane.offsetTop + lane.offsetHeight / 2 + free;
      }
    }
  }
  const lit = s => cat === 'all' || s.c === cat;
  function show(s) {
    if (sel) sel.el.classList.remove('sel');
    sel = s;
    tip.classList.toggle('show', !!s);
    if (!s) return;
    s.el.classList.add('sel');
    tip.replaceChildren(el('b', { textContent: s.t }), el('span', { textContent: `${s.c}, ${s.p}${t([' points', '점'])}, ${clock(s.m)}` }));
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const up = s.y - h - 22 > 0;
    tip.style.transform = `translate(${Math.max(0, Math.min(plot.clientWidth - w, s.x - w / 2))}px,${up ? s.y - h - 22 : s.y + 24}px)`;
  }
  plot.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = plot.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = null, far = 34;
    for (const s of SOLVES) { const d = Math.hypot(s.x - mx, s.y - my); if (lit(s) && d < far) { far = d; best = s; } }
    if (best !== sel) show(best);
  });
  plot.addEventListener('pointerleave', () => show(null));
  function setCat(c) {
    cat = c; press($('cats'), c); show(null); say('ctf', 'ctf ' + c.toLowerCase());
    for (const s of SOLVES) { s.el.classList.toggle('off', !lit(s)); if (s.u) s.el.tabIndex = lit(s) ? 0 : -1; }
    Dust.refresh(plot);
  }
  Dust.add(plot, () => ({ points: SOLVES.filter(lit).map(s => ({ x: s.x, y: s.y, r: 8 + 24 * Math.sqrt(s.p / 474) })) }));
  function drawCats() {
    $('cats').replaceChildren(...['all', ...cats].map(c => { const b = el('button', { type: 'button', textContent: c === 'all' ? t(['All 38', '전체 38']) : `${c} ${count[c]}`, onclick: () => setCat(c) }); b.dataset.v = c; return b; }));
    press($('cats'), cat); say('ctf', 'ctf ' + cat.toLowerCase());
    const head = [['Challenge', '문제'], ['Category', '분야'], ['Points', '점수'], ['Solved (KST)', '푼 시각(KST)']];
    $('table').replaceChildren(
      el('thead', {}, el('tr', {}, ...head.map(h => el('th', { textContent: t(h) })))),
      el('tbody', {}, ...SOLVES.map(s => el('tr', {}, el('td', {}, s.u ? el('a', { href: WRITEUPS + s.u, textContent: s.t }) : s.t), el('td', { textContent: s.c }), el('td', { textContent: s.p }), el('td', { textContent: clock(s.m) })))));
  }
  const MORE = [
    ['2026', ['CODEGATE 2026 qualifier: Ghost (crypto)', 'CODEGATE 2026 예선, 암호 문제 Ghost 풀이']],
    ['2017', ['WhiteHat Contest 2017: Jail write-up', 'WhiteHat Contest 2017, Jail 풀이 공개'], 'https://github.com/dianokor/write-up/tree/master/2017/whitehat/jail'],
    ['2017', ['Lord of the BOF: seven write-ups', '시스템 해킹 워게임 LOB 풀이 7편 공개'], 'https://github.com/dianokor/write-up/tree/master/lob/write-up']
  ];

  /* 이력 */
  const ROLES = [
    [2015, 2015, ['Studied hacking and malware response', '해킹바이러스대응을 전공했습니다.']],
    [2016, 2016, ['Joined A3 Security: incident response, malware analysis and penetration testing', '에이쓰리시큐리티에서 침해사고와 악성코드를 분석하고 모의해킹을 시작했습니다.']],
    [2017, 2019, ['CyberOne penetration testing team: financial and corporate clients, and scenario-based engagements', '싸이버원 모의해킹팀에서 금융권과 기업을 진단하고 시나리오 침투테스트에 참여했습니다.']],
    [2020, 2021, ['Independent tester: about 200 services for a telecom company, plus scheduling for its yearly program', '개인사업을 시작해 통신사 서비스 약 200개를 진단하고 연간 모의해킹 일정을 관리했습니다.']],
    [2022, 2026, ['Year-round testing for a platform company, plus public sector and financial clients', '플랫폼 기업의 연간 모의해킹과 공공, 금융기관 모의해킹을 맡고 있습니다.']]
  ];
  const EVENTS = {
    2015: [['Industrial Engineer Information Processing (Korea)', '정보처리산업기사 취득'], ['Top prize in a school project contest, as team lead', '교내 프로젝트 경진대회 최우수상 (팀장)'], ['Outstanding student award', '교내 인재상']],
    2016: [['Tested financial institutions and a public foundation, servers included', '금융기관과 공공재단 모의해킹, 인프라 진단'], ['Automated malware analysis with Cuckoo Sandbox', 'Cuckoo Sandbox로 악성코드 분석 자동화'], ['Engineer Information Security (Korea)', '정보보안기사 취득'], ['KITRI penetration testing course', 'KITRI 모의해킹과정 수료'], ['Bachelor in information security', '정보보호학 학사']],
    2017: [['Assessed electronic finance infrastructure for a card company', '카드사 전자금융기반시설 취약점 점검'], ['Tested public sector information systems', '공공기관 정보시스템 취약점 진단과 모의해킹'], ['Security testing for ISMS certification', 'ISMS 인증 대응 취약점 진단'], ['Published WhiteHat Contest and LOB write-ups', 'WhiteHat Contest, LOB 풀이 공개']],
    2018: [['Tested bank, insurance and payment services', '은행, 보험, 결제 서비스 모의해킹'], ['Tested a large company and a public institution', '대기업과 공공기관 웹 모의해킹'], ['Analyzed WebLogic CVE-2017-10271 and presented it at a seminar', 'WebLogic CVE-2017-10271 취약점 분석 및 세미나 발표'], ['Secure coding class for public sector security staff', '공공기관 보안 담당자 시큐어코딩 교육']],
    2019: [['Nine-month scenario pentest of a corporate group', '대기업 그룹 시나리오 침투테스트 9개월'], ['Assessed electronic finance infrastructure for banks', '은행 전자금융기반시설 취약점 진단, 보안성심의 대응'], ['Verified fixes for an insurance company', '보험사 모의해킹 이행점검'], ['Security consulting for public institutions, privacy included', '공공기관 개인정보보호 강화, 보안관리 이행지원 컨설팅'], ['Web assessments for public sector systems', '공공기관 웹 취약점 진단']],
    2020: [['Started year-round app testing for a telecom company', '통신사 앱 연간 모의해킹 시작'], ['Tested public sector systems that hold personal data', '공공기관 개인정보처리시스템 진단'], ['Tested a money transfer app', '송금 앱 취약점 진단'], ['Web assessments for online services', '온라인 서비스 웹 취약점 진단']],
    2021: [['Integrated security testing for a telecom company', '통신사 통합보안검증과 모의해킹'], ['Penetration drill for a public institution', '공공기관 전산망 모의침투 훈련'], ['Tested public sector systems that hold personal data', '공공기관 개인정보처리시스템 취약점 진단'], ['Tested a money transfer app', '송금 앱 모의해킹'], ['Gave a seminar on bypassing app protection', '앱 보안솔루션 우회 세미나 발표']],
    2022: [['Started year-round testing for a platform company', '플랫폼 기업 연간 모의해킹 시작'], ['Penetration test of a public institution', '공공기관 모의침투'], ['Web pentests for public institutions and companies', '공공기관과 기업 웹 모의해킹']],
    2023: [['KISA bounty for a new vulnerability (KVE-2023-5049, undisclosed)', '신규 취약점 KISA 신고포상 (KVE-2023-5049, 비공개)'], ['Scenario pentest of a large company', '대기업 시나리오 모의해킹'], ['Assessed electronic finance infrastructure', '전자금융기반시설 취약점 분석평가'], ['Web, app, server and source code review for a large company', '대기업 웹, 앱, 인프라, 소스코드 진단'], ['Web pentests for public institutions, two-factor login included', '공공기관 웹 모의해킹과 2차 인증 진단'], ['Year-round testing for a platform company', '플랫폼 기업 연간 모의해킹']],
    2024: [['Web assessments for public institutions', '공공기관 웹 취약점 진단'], ['Checked an identity verification service', '본인인증서비스 보안 점검'], ['Year-round testing for a platform company', '플랫폼 기업 연간 모의해킹']],
    2025: [['Security assessment of public institutions', '공공기관 정보보안 수준 진단'], ['Web assessment for a central government ministry', '중앙부처 웹 취약점 진단'], ["Web assessment for a company's new core system", '기업 차세대 시스템 웹 취약점 진단'], ['Year-round testing for a platform company', '플랫폼 기업 연간 모의해킹']],
    2026: [['Black-box and grey-box pentests, including Active Directory', '블랙박스와 그레이박스 침투테스트, Active Directory 진단'], ['Internal network pentest and source code review for public institutions', '공공기관 전산망 침투테스트와 소스코드 진단'], ['Tested web and mobile apps of financial companies', '금융사 웹과 모바일 앱 취약점 점검'], ['Tested AI web services and a chatbot', 'AI 웹 서비스와 챗봇 취약점 진단'], ['OSCP+ and OSCP', 'OSCP+, OSCP 취득'], ["2nd in the Sherlock'd CTF online qualifier", "Sherlock'd CTF 온라인 예선 2위"], ['Built an AI harness and agent orchestration', 'AI 하네스와 오케스트레이션 구축'], ['Building ZEROTH RED+', 'ZEROTH RED+ 개발']]
  };
  // 연도별 수행 건수(시작한 해 기준). 순서는 FIELDS와 같다.
  const FIELDS = [['Public sector, education', '공공, 교육'], ['Finance', '금융'], ['IT, telecom', 'IT, 통신'], ['Other companies', '일반 기업']];
  const DONE = { 2016: [1, 2, 0, 0], 2017: [2, 2, 0, 1], 2018: [1, 6, 0, 2], 2019: [5, 3, 0, 1], 2020: [6, 1, 2, 1], 2021: [5, 1, 1, 0], 2022: [3, 0, 2, 1], 2023: [8, 1, 2, 3], 2024: [11, 1, 1, 0], 2025: [2, 0, 1, 1], 2026: [3, 4, 5, 4] };
  const add = list => list.reduce((a, b) => a + b, 0), TOTAL = add(Object.values(DONE).map(add));
  const cases = n => t([`${n}`, `${n}건`]);
  const GROUPS = [
    [['Certifications', '자격'], [['2026', ['OSCP+', 'OSCP+']], ['2026', ['OSCP', 'OSCP']], ['2016', ['Engineer Information Security', '정보보안기사']], ['2015', ['Industrial Engineer Information Processing', '정보처리산업기사']], ['2014', ['Network Administrator, Level 2', '네트워크관리사 2급']]]],
    [['Talks and teaching', '발표와 교육'], [['2021', ['Seminar on debugging-based app testing', '디버깅을 활용한 앱 모의해킹 세미나']], ['2018', ['In-house session on WebLogic RCE', 'WebLogic 원격 코드 실행 사내 세미나']], ['2018', ['Secure coding class for public sector security staff', '공공기관 보안 담당자 시큐어코딩 교육']]]],
    [['Education and awards', '학력과 수상'], [['2026', ["2nd, Sherlock'd CTF online qualifier", "Sherlock'd CTF 온라인 예선 2위"]], ['2023', ['KISA bounty for a new vulnerability (KVE-2023-5049, undisclosed)', 'KISA 신고포상 (KVE-2023-5049, 비공개)']], ['2021', ['App analysis training at WINS', '윈스 에뮬레이터 앱 분석 실습 수료']], ['2016', ['Bachelor in information security', '정보보호학 학사']], ['2016', ['KITRI penetration testing course, 12th class', 'KITRI 모의해킹과정 12기']], ['2016', ['Associate degree in information security', '정보보호학 전문학사']], ['2015', ['Top prize, school project contest', '교내 프로젝트 경진대회 최우수상']], ['2015', ['Outstanding student award', '교내 인재상']]]]
  ];
  const listed = ([y, n, u]) => el('li', {}, el('time', { textContent: y }), u ? el('a', { href: u, textContent: t(n) }) : t(n));
  function drawLists() {
    $('more').replaceChildren(...MORE.map(listed));
    $('groups').replaceChildren(...GROUPS.map(([k, list]) => el('div', {}, el('h3', { textContent: t(k) }), el('ul', { className: 'more' }, ...list.map(listed)))));
  }
  const range = $('year'), yearSlot = document.querySelector('[data-scene=year]');
  for (let y = 2015; y <= 2026; y++) $('ticks').append(el('span', { textContent: y }));
  function drawYear() {
    const y = +range.value, role = ROLES.find(r => y >= r[0] && y <= r[1]);
    range.setAttribute('aria-valuetext', y + ', ' + t(role[2]));
    say('career', 'year ' + y);
    const done = DONE[y], row = (k, n) => el('div', {}, el('dt', { textContent: t(k) }), el('dd', { textContent: cases(n) }));
    $('role').replaceChildren(
      el('div', {}, el('b', { textContent: y }), t(role[2]), ...(done ? [
        el('p', { textContent: t([`${add(done)} projects this year, ${TOTAL} since 2016`, `수행 ${add(done)}건 (2016년부터 모두 ${TOTAL}건)`]) }),
        el('dl', {}, ...FIELDS.flatMap((k, i) => done[i] ? [row(k, done[i])] : []))] : [])),
      el('ul', {}, ...EVENTS[y].map(e => el('li', { textContent: t(e) }))));
    Dust.refresh(yearSlot);
  }
  range.addEventListener('input', drawYear);
  Dust.add(yearSlot, () => ({ text: range.value }));

  /* 명령창 */
  const cmd = $('cmd'), out = $('out'), log = $('log'), box = $('console');
  const TRIES = ['help', 'work pentest', 'write hello', 'work harness', 'cve 5195', 'ctf crypto', 'year 2016', 'shake'];
  const SECTIONS = 'work  research  ctf  career';
  let moved = false, past = [], back = 0;
  const jump = id => {
    $(id).scrollIntoView({ behavior: Dust.still ? 'auto' : 'smooth' });
    moved = true;
    if (!wide.matches) cmd.blur();
  };
  const HELP = [
    ['write <text>', 'spell anything with the particles', '입자로 원하는 글자를 씁니다'],
    ['work <name>', 'open selected work: ' + Object.keys(WORK).join(', '), '주요 실적을 엽니다: ' + Object.keys(WORK).join(', ')],
    ['cve <number>', 'open a CVE I studied', '분석한 CVE를 엽니다'],
    ['ctf <category>', 'filter CTF solves', 'CTF 풀이를 분야별로 봅니다'],
    ['year <2015-2026>', 'go to a year', '해당 연도로 이동합니다'],
    ['cd <section>', 'work, research, ctf, career', 'work, research, ctf, career로 이동합니다'],
    ['shake', 'scatter the particles', '입자를 흩뜨립니다'],
    ['lang en|ko', 'switch language', '언어를 바꿉니다'],
    ['clear', 'reset', '처음 상태로 되돌립니다']
  ];
  function run(line) {
    const [name, ...rest] = line.trim().split(/\s+/), arg = rest.join(' '), low = arg.toLowerCase();
    switch (name.toLowerCase()) {
      case 'help': return HELP.map(h => (wide.matches ? h[0].padEnd(20) : h[0] + '\n  ') + t([h[1], h[2]])).join('\n');
      case 'ls': return SECTIONS;
      case 'cd': { const id = low.replace(/^[~./]+|\/$/g, '') || 'top'; if (!lines[id]) return SECTIONS; jump(id); return id; }
      case 'whoami': if (word !== NAME) { word = NAME; Dust.refresh(hero); } say('top', 'whoami'); return t(['DongHun Seo, penetration tester, freelance (own business)', '서동훈, 모의해킹, 프리랜서(개인사업)']);
      case 'write': {
        if (!arg) return t(['Example: write hello', '예: write 안녕하세요']);
        word = [...arg].slice(0, 14).join(''); Dust.refresh(hero); say('top', 'write ' + word); jump('top');
        return t(['Writing: ', '쓰는 중: ']) + word;
      }
      case 'work': {
        const id = WORK[low] ? low : pickd;
        jump('work'); setWork(id); return t(WORK[id][2]);
      }
      case 'cve': {
        const id = low && Object.keys(CVES).find(c => c.endsWith(low.replace(/^cve-/, '')) || CVES[c][0].toLowerCase().includes(low));
        jump('research');
        if (!id) return Object.keys(CVES).map(c => 'CVE-' + c + '  ' + CVES[c][0]).join('\n');
        setCve(id); return 'CVE-' + id + '  ' + CVES[id][0];
      }
      case 'ctf': {
        const c = low && cats.find(c => c.toLowerCase().includes(low));
        jump('ctf'); setCat(c || 'all');
        return c ? `${c}: ${count[c]}` : cats.map(c => `${c}: ${count[c]}`).join('\n');
      }
      case 'year': {
        const y = +arg;
        if (!(y >= 2015 && y <= 2026)) return '2015 - 2026';
        range.value = y; jump('career'); drawYear(); return t(ROLES.find(r => y >= r[0] && y <= r[1])[2]);
      }
      case 'shake': Dust.shake(); return Dust.still ? t(['Motion is paused.', '애니메이션이 멈춰 있습니다.']) : t(['Done.', '흩뜨렸습니다.']);
      case 'lang': if (/^(en|ko)$/.test(low)) setLang(low, true); return root.lang;
      case 'clear': word = NAME; say('top', 'whoami'); setCat('all'); Dust.refresh(hero); log.replaceChildren(); return '';
      default: return t(['Unknown command. Try help.', '없는 명령입니다. help를 입력해 보세요.']);
    }
  }
  function submit(line) {
    if (!line.trim()) return;
    past.push(line); back = past.length; moved = false;
    const text = run(line);
    out.hidden = moved && !text.includes('\n');   // 화면이 바뀌는 명령은 결과를 가리지 않게 접는다
    if (text) log.append(el('b', { textContent: '$ ' + line.trim() }), text + '\n');
    while (log.childNodes.length > 24) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  $('form').addEventListener('submit', e => { e.preventDefault(); const v = cmd.value; cmd.value = ''; submit(v); });
  $('tries').append(...TRIES.map(c => el('button', { type: 'button', textContent: c, onclick: () => submit(c) })));
  cmd.addEventListener('focus', () => { out.hidden = false; });
  cmd.addEventListener('click', () => { out.hidden = false; });
  const WORDS = ['help', 'ls', 'whoami', 'clear', 'shake', 'lang en', 'lang ko', 'write ', ...SECTIONS.split('  ').map(s => 'cd ' + s), ...Object.keys(WORK).map(w => 'work ' + w), ...Object.keys(CVES).map(c => 'cve ' + c), ...cats.map(c => 'ctf ' + c.toLowerCase()), 'year 20'];
  cmd.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      back = Math.max(0, Math.min(past.length, back + (e.key === 'ArrowUp' ? -1 : 1)));
      cmd.value = past[back] || '';
    }
    // 입력한 글자로 시작하는 명령이 있을 때만 Tab으로 완성하고, 없으면 원래대로 다음 칸으로 간다.
    if (e.key === 'Tab' && !e.shiftKey && cmd.value) {
      const hits = WORDS.filter(w => w.startsWith(cmd.value.toLowerCase()) && w !== cmd.value.toLowerCase());
      if (!hits.length) return;
      e.preventDefault();
      let same = hits[0];
      for (const h of hits) while (!h.startsWith(same)) same = same.slice(0, -1);
      cmd.value = same.length > cmd.value.length ? same : hits[0];
    }
  });
  addEventListener('pointerdown', e => { if (!box.contains(e.target) && e.target.closest('#start') === null) out.hidden = true; });
  for (const n of ['wheel', 'touchmove']) addEventListener(n, e => { if (!box.contains(e.target)) out.hidden = true; }, { passive: true });   // 화면을 넘기면 결과를 접는다
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { out.hidden = true; cmd.blur(); }
    if (e.key === '/' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); cmd.focus(); }
  });
  $('start').onclick = () => cmd.focus();

  /* 움직임 */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const nameMotion = () => { $('motion').textContent = Dust.still ? t(['Play', '재생']) : t(['Pause', '멈춤']); $('motion').setAttribute('aria-label', Dust.still ? t(['Play motion', '애니메이션 재생']) : t(['Pause motion', '애니메이션 멈춤'])); };
  $('motion').onclick = () => { Dust.setStill(!Dust.still); nameMotion(); };
  calm.addEventListener('change', () => { Dust.setStill(calm.matches); nameMotion(); });

  /* 언어 */
  function setLang(l, save) {
    root.lang = l;
    if (save) try { localStorage.setItem('lang', l); } catch {}
    for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    cmd.placeholder = t(['try help', 'help를 입력해 보세요']);
    say('top', word === NAME ? 'whoami' : 'write ' + word); drawWork(); setCve(cve); drawCats(); drawLists(); drawYear(); show(null); nameMotion();
    layPlot(); Dust.refresh();
  }
  for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => setLang(b.dataset.lang, true);

  const seen = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  for (const e of document.querySelectorAll('main section:not(.hero) > :not([data-scene]):not(input):not(.ticks)')) { e.classList.add('rise'); seen.observe(e); }

  const typed = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { const l = lines[e.target.id.slice(3)]; l.on = true; typed.unobserve(l.b); say(e.target.id.slice(3), l.text); } });
  for (const id in lines) typed.observe(lines[id].b);

  setLang(root.lang);
  new ResizeObserver(() => { layPlot(); Dust.refresh(); }).observe(plot);
  const links = [...document.querySelectorAll('nav a')];
  Dust.start(calm.matches, scene => {
    const id = scene.el.closest('section').id;
    for (const a of links) a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
  nameMotion();
  // 글꼴 파일은 늦게 올 수 있으므로 올 때마다 모양을 다시 잡는다.
  const fonts = () => Promise.all([document.fonts.load('800 100px "Pretendard Variable"', NAME + '0123456789CVE-'), document.fonts.load('500 10px "Geist Mono"')]).then(() => Dust.fonts(), () => {});
  for (const l of document.querySelectorAll('[data-font]')) { if (l.sheet) fonts(); l.addEventListener('load', fonts); }
}
