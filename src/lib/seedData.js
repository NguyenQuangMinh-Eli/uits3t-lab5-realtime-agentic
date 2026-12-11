/**
 * Grounded #JusticeForHimassTanVuu esports telemetry evidence dataset (Sept 23, 2026 ban timeline).
 * Shared between MongoDB seeder (server/seed.js) and offline client preview fallback.
 */
export const SEED_REELS = [
  {
    _id: '66f1a0000000000000000101',
    title: 'Himass — PGS Finals Erangel Compound Spray (60fps Handcam POV)',
    player: 'Himass',
    tournamentStage: 'PGS Finals',
    weapon: 'Beryl M762 (Red Dot)',
    description:
      'Synchronized overhead handcam and in-game POV showing natural vertical mouse pull-down across a 28-round Beryl spray during PGS Finals Match 4.',
    videoUrl: 'telemetry://handcam/himass-pgs-erangel-60fps',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    zone: 'APAC-SG',
    endorsements: 1428,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-23T14:12:08.410Z',
      handcamTimestamp: '2026-09-23T14:12:08.410Z',
      deltaMs: 0,
      matchId: 'PGS-2026-FINALS-M04',
      officialReason: 'Automated anti-cheat flag: low vertical recoil variance anomaly',
      handcamFinding: 'Frame-locked 60.0fps wrist pull matches exact 14.2° vertical compensation curve with 0ms AV desync.'
    },
    telemetrySamples: [
      { frame: 1, fps: 60.0, recoilDeg: 13.8, offsetMs: 0 },
      { frame: 15, fps: 60.0, recoilDeg: 14.2, offsetMs: 0 },
      { frame: 30, fps: 59.9, recoilDeg: 14.4, offsetMs: 1 },
      { frame: 45, fps: 60.0, recoilDeg: 14.1, offsetMs: 0 },
      { frame: 60, fps: 60.0, recoilDeg: 14.2, offsetMs: 0 }
    ]
  },
  {
    _id: '66f1a0000000000000000102',
    title: 'TanVuu — Miramar Ridge Counter-Spray Micro-Corrections',
    player: 'TanVuu',
    tournamentStage: 'PGS Finals',
    weapon: 'AUG A3 (3x Scope)',
    description:
      'High-contrast 60fps handcam proving manual horizontal micro-adjustments on 110m ridge targets right before the Sept 23 sanctions notice.',
    videoUrl: 'telemetry://handcam/tanvuu-miramar-aug-60fps',
    fps: 59.8,
    verticalRecoilDeg: 11.6,
    syncOffsetMs: 2,
    zone: 'APAC-SG',
    endorsements: 1194,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-23T15:04:22.190Z',
      handcamTimestamp: '2026-09-23T15:04:22.192Z',
      deltaMs: 2,
      matchId: 'PGS-2026-FINALS-M06',
      officialReason: 'Heuristic burst pattern flagged during mid-range AUG spray',
      handcamFinding: 'Continuous 59.8fps optical mouse tracking confirms human grip reset between bursts (2ms offset).'
    },
    telemetrySamples: [
      { frame: 1, fps: 59.9, recoilDeg: 11.4, offsetMs: 1 },
      { frame: 15, fps: 59.8, recoilDeg: 11.6, offsetMs: 2 },
      { frame: 30, fps: 59.7, recoilDeg: 11.8, offsetMs: 2 },
      { frame: 45, fps: 59.8, recoilDeg: 11.5, offsetMs: 2 },
      { frame: 60, fps: 59.9, recoilDeg: 11.6, offsetMs: 1 }
    ]
  },
  {
    _id: '66f1a0000000000000000103',
    title: 'Himass — APAC Qualifier Vehicle Track & Seat-Swap Audit',
    player: 'Himass',
    tournamentStage: 'APAC Qualifier',
    weapon: 'M416 (2x Scope)',
    description:
      'Dual-camera telemetry capture showing keyboard seat-swap timing and steady forearm sweep across moving Dacia targets.',
    videoUrl: 'telemetry://handcam/himass-apac-m416-60fps',
    fps: 59.6,
    verticalRecoilDeg: 9.8,
    syncOffsetMs: 3,
    zone: 'KR-SEOUL',
    endorsements: 865,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-21T11:40:10.050Z',
      handcamTimestamp: '2026-09-21T11:40:10.053Z',
      deltaMs: 3,
      matchId: 'APAC-QUAL-2026-M11',
      officialReason: 'Retroactive telemetry flag cross-referenced in Sept 23 ban wave',
      handcamFinding: 'Physical keystroke actuation precedes server tick by 3ms; recoil delta stays within human APAC baseline.'
    },
    telemetrySamples: [
      { frame: 1, fps: 59.6, recoilDeg: 9.7, offsetMs: 3 },
      { frame: 15, fps: 59.5, recoilDeg: 9.9, offsetMs: 3 },
      { frame: 30, fps: 59.7, recoilDeg: 9.8, offsetMs: 2 },
      { frame: 45, fps: 59.6, recoilDeg: 10.0, offsetMs: 3 },
      { frame: 60, fps: 59.6, recoilDeg: 9.8, offsetMs: 3 }
    ]
  },
  {
    _id: '66f1a0000000000000000104',
    title: 'TanVuu — Live Handcam Verification Session (1000Hz Mouse Overlay)',
    player: 'TanVuu',
    tournamentStage: 'Handcam Verification',
    weapon: 'Beryl M762 (Holo)',
    description:
      'Post-sanction open community verification session with raw USB polling telemetry overlay and studio clock in frame.',
    videoUrl: 'telemetry://handcam/tanvuu-verification-beryl-60fps',
    fps: 60.0,
    verticalRecoilDeg: 14.5,
    syncOffsetMs: 0,
    zone: 'APAC-SG',
    endorsements: 1032,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-24T09:15:00.000Z',
      handcamTimestamp: '2026-09-24T09:15:00.000Z',
      deltaMs: 0,
      matchId: 'COMMUNITY-AUDIT-01',
      officialReason: 'Independent post-ban reproduction under supervised LAN-grade setup',
      handcamFinding: 'Exact reproduction of PGS spray tightness at 60.0fps proves reproducible mechanical skill.'
    },
    telemetrySamples: [
      { frame: 1, fps: 60.0, recoilDeg: 14.3, offsetMs: 0 },
      { frame: 15, fps: 60.0, recoilDeg: 14.5, offsetMs: 0 },
      { frame: 30, fps: 60.0, recoilDeg: 14.6, offsetMs: 0 },
      { frame: 45, fps: 60.0, recoilDeg: 14.5, offsetMs: 0 },
      { frame: 60, fps: 60.0, recoilDeg: 14.4, offsetMs: 0 }
    ]
  },
  {
    _id: '66f1a0000000000000000105',
    title: 'Himass — Scrim Frame-Jitter Stress Capture (Marginal Tolerance Check)',
    player: 'Himass',
    tournamentStage: 'Scrim Telemetry',
    weapon: 'AKM (Iron Sight)',
    description:
      'Marginal 57.2fps capture recorded during high-smoke late-zone fight illustrating frame jitter tolerance zone (55–59fps).',
    videoUrl: 'telemetry://handcam/himass-scrim-akm-marginal',
    fps: 57.2,
    verticalRecoilDeg: 15.8,
    syncOffsetMs: 8,
    zone: 'KR-SEOUL',
    endorsements: 492,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-22T18:22:45.100Z',
      handcamTimestamp: '2026-09-22T18:22:45.108Z',
      deltaMs: 8,
      matchId: 'SCRIM-KR-2026-0922',
      officialReason: 'Packet jitter spike misinterpreted as abnormal input smoothing',
      handcamFinding: '8ms smoke-zone frame jitter explains timestamp clustering; HUD flags MARGINAL tolerance.'
    },
    telemetrySamples: [
      { frame: 1, fps: 57.8, recoilDeg: 15.6, offsetMs: 7 },
      { frame: 15, fps: 57.0, recoilDeg: 15.9, offsetMs: 9 },
      { frame: 30, fps: 56.9, recoilDeg: 15.8, offsetMs: 8 },
      { frame: 45, fps: 57.4, recoilDeg: 15.7, offsetMs: 8 },
      { frame: 60, fps: 57.2, recoilDeg: 15.8, offsetMs: 8 }
    ]
  },
  {
    _id: '66f1a0000000000000000106',
    title: 'TanVuu — APAC Qualifier Taego Close-Quarters Clutch',
    player: 'TanVuu',
    tournamentStage: 'APAC Qualifier',
    weapon: 'ACE32 (Red Dot)',
    description:
      'Rapid 1v3 clutch inside Taego warehouse with zero-desync wrist flick telemetry and verifiable microphone audio spikes.',
    videoUrl: 'telemetry://handcam/tanvuu-taego-ace32-60fps',
    fps: 59.9,
    verticalRecoilDeg: 12.9,
    syncOffsetMs: 1,
    zone: 'APAC-SG',
    endorsements: 741,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-20T13:05:11.880Z',
      handcamTimestamp: '2026-09-20T13:05:11.881Z',
      deltaMs: 1,
      matchId: 'APAC-QUAL-2026-M07',
      officialReason: 'Rapid target transfer included in automated review dossier',
      handcamFinding: 'Clear 18cm pad sweep captured on overhead camera aligns within 1ms of server hit registration.'
    },
    telemetrySamples: [
      { frame: 1, fps: 60.0, recoilDeg: 12.8, offsetMs: 1 },
      { frame: 15, fps: 59.9, recoilDeg: 13.0, offsetMs: 1 },
      { frame: 30, fps: 59.8, recoilDeg: 12.9, offsetMs: 1 },
      { frame: 45, fps: 59.9, recoilDeg: 12.9, offsetMs: 1 },
      { frame: 60, fps: 60.0, recoilDeg: 12.8, offsetMs: 0 }
    ]
  },
  {
    _id: '66f1a0000000000000000107',
    title: 'Himass — Broadcast Replay Desync Artifact Comparison (<55fps Warning)',
    player: 'Himass',
    tournamentStage: 'Handcam Verification',
    weapon: 'Mk12 (6x Scope)',
    description:
      'Side-by-side audit proving how 52.4fps observer replay compression causes apparent recoil snapping not present in raw 60fps local VOD.',
    videoUrl: 'telemetry://handcam/himass-observer-desync-audit',
    fps: 52.4,
    verticalRecoilDeg: 8.7,
    syncOffsetMs: 34,
    zone: 'EU-FRA',
    endorsements: 918,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-23T14:35:40.200Z',
      handcamTimestamp: '2026-09-23T14:35:40.234Z',
      deltaMs: 34,
      matchId: 'PGS-2026-OBSERVER-REPLAY',
      officialReason: 'Observer client replay artifact cited in preliminary sanction report',
      handcamFinding: 'DESYNC detected (<55fps, 34ms offset): proves observer stream dropped frames and invalidated recoil clip.'
    },
    telemetrySamples: [
      { frame: 1, fps: 53.0, recoilDeg: 8.5, offsetMs: 30 },
      { frame: 15, fps: 52.1, recoilDeg: 8.9, offsetMs: 36 },
      { frame: 30, fps: 52.4, recoilDeg: 8.7, offsetMs: 34 },
      { frame: 45, fps: 51.9, recoilDeg: 8.8, offsetMs: 37 },
      { frame: 60, fps: 52.6, recoilDeg: 8.6, offsetMs: 33 }
    ]
  },
  {
    _id: '66f1a0000000000000000108',
    title: 'TanVuu — PGS Viewership Drop (-66%) Community Petition Brief',
    player: 'TanVuu',
    tournamentStage: 'PGS Finals',
    weapon: 'M416 (Red Dot)',
    description:
      'Full tournament telemetry recap highlighting ~66% PGS viewership drop after Sept 23 sanctions and calling for transparent handcam review.',
    videoUrl: 'telemetry://handcam/tanvuu-pgs-petition-brief',
    fps: 60.0,
    verticalRecoilDeg: 10.4,
    syncOffsetMs: 0,
    zone: 'APAC-SG',
    endorsements: 1510,
    banTimeline: {
      banDate: '2026-09-23',
      serverLogTimestamp: '2026-09-23T16:00:00.000Z',
      handcamTimestamp: '2026-09-23T16:00:00.000Z',
      deltaMs: 0,
      matchId: 'PGS-2026-VIEWERSHIP-AUDIT',
      officialReason: 'Public KRAFTON sanction announcement triggering regional boycott',
      handcamFinding: 'Zero-desync 60.0fps telemetry dossier submitted with community signatures for independent appeal panel.'
    },
    telemetrySamples: [
      { frame: 1, fps: 60.0, recoilDeg: 10.3, offsetMs: 0 },
      { frame: 15, fps: 60.0, recoilDeg: 10.4, offsetMs: 0 },
      { frame: 30, fps: 60.0, recoilDeg: 10.5, offsetMs: 0 },
      { frame: 45, fps: 59.9, recoilDeg: 10.4, offsetMs: 0 },
      { frame: 60, fps: 60.0, recoilDeg: 10.4, offsetMs: 0 }
    ]
  }
];

export const SEED_MESSAGES = [
  {
    _id: '66f1b0000000000000000201',
    roomId: 'appeal-hub',
    senderUid: 's3t-analyst-01',
    senderName: 'Minh Analyst (S3T)',
    role: 'analyst',
    text: 'Welcome to the #JusticeForHimassTanVuu Community Appeal Hub. Verify 60fps handcam syncOffsetMs before staging formal appeals.',
    agentAssisted: false,
    createdAt: '2026-09-24T08:00:00.000Z'
  },
  {
    _id: '66f1b0000000000000000202',
    roomId: 'appeal-hub',
    senderUid: 's3t-mod-02',
    senderName: 'PUBG VN Telemetry Mod',
    role: 'moderator',
    text: 'PGS Finals Match 4 handcam audit is live: Himass Beryl spray clocks 60.0fps NOMINAL with 0ms offset against server logs.',
    agentAssisted: false,
    createdAt: '2026-09-24T08:04:30.000Z'
  },
  {
    _id: '66f1b0000000000000000203',
    roomId: 'hen-ho-nhung-khong-yeu',
    senderUid: 'khiem-tactical',
    senderName: 'Khiem (S3T Lead)',
    role: 'moderator',
    text: 'Chao mung den phong chien thuat "Hen Ho Nhung Khong Yeu" (Khiem & Huong Giang). Kiem tra Chrome DevTools WS tab: chi duy nhat 1 ket noi WebSocket!',
    agentAssisted: false,
    createdAt: '2026-09-24T08:10:00.000Z'
  },
  {
    _id: '66f1b0000000000000000204',
    roomId: 'hen-ho-nhung-khong-yeu',
    senderUid: 'huong-giang-tactical',
    senderName: 'Huong Giang',
    role: 'analyst',
    text: 'Da xac nhan: doi phong giua Appeal Hub va Hen Ho Nhung Khong Yeu phai goi unbind_all(), unsubscribe(), va disconnect() sach se khong leak.',
    agentAssisted: false,
    createdAt: '2026-09-24T08:12:15.000Z'
  }
];

export const ROOM_METADATA = {
  'appeal-hub': {
    id: 'appeal-hub',
    title: 'Community Appeal Hub',
    subtitle: '#JusticeForHimassTanVuu Evidence Verification',
    badge: 'Room A'
  },
  'hen-ho-nhung-khong-yeu': {
    id: 'hen-ho-nhung-khong-yeu',
    title: 'Hẹn Hò Nhưng Không Yêu',
    subtitle: 'Khiem & Huong Giang Tactical Debate Room',
    badge: 'Room B'
  }
};
