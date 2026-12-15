// 해루스킨 데이터: 계산은 모두 공용 코어(shared/haeru-core.js)가 하고, 여기서는 화면이 쓰는 이름으로 옮겨 담는다
let myName = '-';

/** 한 줄에 보이는 값. s: 공용 코어의 own(자기 값) 또는 total(소환수까지 합친 값) */
class HaeruData {
    constructor(c, s, e) {
        this.Job = c.job;
        // 색 기준: 사람은 직업 그대로(색 함수가 1차 클래스를 2차 직업으로 바꾼다), 소환수는 주인 직업
        this.Class = c.isPet ? c.cls : c.job;
        this.petOwner = c.owner;
        this.Name = c.name;
        this.DURATION = s.seconds;

        this.PTime = s.duration;
        this.PDPS = s.dps;
        this.Time = e.duration;
        this.DPS = s.encdps;
        this.Last10 = s.last10;
        this.Last30 = s.last30;
        this.Last60 = s.last60;
        this.Last180 = s.last180;
        this.Dper = s.damagePct;
        this.Damage = s.damage;
        this.ACC = s.missPct;
        this.Swing = s.swings;
        this.Hit = s.hits;
        this.DHit = s.directHits;
        this.DHIT = s.directPct;
        this.CHit = s.critHits;
        this.CHIT = s.critPct;
        this.CDHit = s.critDirectHits;
        this.CDHIT = s.critDirectPct;
        this.Miss = s.misses;
        this.Avoid = s.hitsFailed;
        this.MaxHitVal = s.maxHit.value;
        this.MaxHitStr = s.maxHit.name;
        this.DTaken = s.damageTaken;
        this.HTaken = s.healsTaken;
        this.PARRY = `${HaeruCore.fixed(s.parryPct, 0)}%`;
        this.BLOCK = `${HaeruCore.fixed(s.blockPct, 0)}%`;

        this.HPS = s.enchps;
        this.Hper = s.healedPct;
        this.Healed = s.healed;
        this.EffHeal = s.effHealed;
        this.DShield = s.damageShield;
        this.OverHeal = s.overHeal;
        this.OHEAL = s.overHealPct;
        this.Heal = s.heals;
        this.CHeal = s.critHeals;
        this.CHEAL = s.critHealPct;
        this.MaxHealVal = s.maxHeal.value;
        this.MaxHealStr = s.maxHeal.name;
        this.Dispel = s.cures;
        this.Absorb = s.absorbHeal;
        this.Replenish = s.powerHeal;
        this.Death = s.deaths;
    }
}

/**
 * 화면 한 번 그릴 데이터. sortkey: 'DPS' 또는 'HPS'
 * Combatant[이름]: { Haeru: 자기 값, merged: 소환수 합산을 켜면 소환수까지 합친 값 } (merged 기준 큰 순서)
 */
class LastHaeruData {
    constructor(e, sortkey) {
        const result = HaeruCore.analyze(e);
        const pets = localStorage.getItem('pets') == 1;
        this.duration = result.encounter.duration;
        this.title = result.encounter.title;
        this.zone = result.encounter.zone;
        this.RDPS = Math.floor(result.encounter.encdps);
        this.RHPS = Math.floor(result.encounter.enchps);
        this.combatKey = result.combatKey;

        const rows = Object.keys(result.combatants).map((key) => {
            const c = result.combatants[key];
            return {
                key,
                Haeru: new HaeruData(c, c.own, result.encounter),
                merged: new HaeruData(c, pets ? c.total : c.own, result.encounter),
            };
        });
        rows.sort((a, b) => b.merged[sortkey] - a.merged[sortkey]);
        this.Combatant = {};
        for (const row of rows) this.Combatant[row.key] = { Haeru: row.Haeru, merged: row.merged };

        myName = HaeruCore.myName() || '-';
        const field = sortkey == 'DPS' ? 'Damage' : 'Healed';
        this.maxDamage = rows.reduce((max, row) => Math.max(max, row.merged[field]), 0);
    }
}
