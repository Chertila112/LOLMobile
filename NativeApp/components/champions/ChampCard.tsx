import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { ChampStat } from '@/types/types';
import CardWrapperShadow from '../CardWrapperShadow';
import ImageContainer from '../ImageContainer';
import { DDragon } from '@/utils/ddragon';

type ChampionProps = {
  champion: ChampStat;
};

const imageSize = 100;

type Insight = {
  text: string;
  type: 'positive' | 'negative' | 'warning' | 'neutral';
};

const generateInsights = (champ: ChampStat): Insight[] => {
  const insights: Insight[] = [];
  const cv = champ.damageStd / champ.avgDamage;

  // Стабильность урона
  if (cv < 0.15) {
    insights.push({ text: `Стабильный урон (+/-${champ.damageStd})`, type: 'positive' });
  } else if (cv < 0.3) {
    insights.push({ text: `Умеренная стабильность (+/-${champ.damageStd})`, type: 'neutral' });
  } else {
    insights.push({ text: `Высокий разброс (+/-${champ.damageStd})`, type: 'warning' });
  }

  // Медиана vs Среднее
  const ratioMedian = champ.avgDamage > 0 ? champ.damageMedian / champ.avgDamage : 1;
  if (ratioMedian < 0.9) {
    insights.push({ text: `Медиана ниже среднего (${(champ.damageMedian / 1000).toFixed(1)}k)`, type: 'warning' });
  } else if (ratioMedian > 1.1) {
    insights.push({ text: `Медиана выше среднего (${(champ.damageMedian / 1000).toFixed(1)}k)`, type: 'positive' });
  } else {
    insights.push({ text: `Медиана примерно равна среднему (${(champ.damageMedian / 1000).toFixed(1)}k)`, type: 'neutral' });
  }

  // IQR
  const iqr = champ.damageIqr[1] - champ.damageIqr[0];
  if (champ.damageMedian > 0) {
    const iqrRatio = iqr / champ.damageMedian;
    if (iqrRatio < 0.2) {
      insights.push({ text: `Узкий разброс (50% игр близки)`, type: 'positive' });
    } else if (iqrRatio > 0.5) {
      insights.push({ text: `Широкий разброс (50% игр сильно разнятся)`, type: 'warning' });
    } else {
      insights.push({ text: `Разброс в норме (Q1–Q3: ${(champ.damageIqr[0] / 1000).toFixed(1)}k–${(champ.damageIqr[1] / 1000).toFixed(1)}k)`, type: 'neutral' });
    }
  }

  // Тренд EWMA
  if (champ.damageEwma > champ.avgDamage * 1.05) {
    insights.push({ text: `Тренд урона растёт`, type: 'positive' });
  } else if (champ.damageEwma < champ.avgDamage * 0.95) {
    insights.push({ text: `Тренд урона падает`, type: 'negative' });
  } else {
    insights.push({ text: `Тренд урона ровный`, type: 'neutral' });
  }

  // Z-score последней игры
  if (champ.damageZLast > 2.0) {
    insights.push({ text: `Последняя игра — выдающаяся`, type: 'positive' });
  } else if (champ.damageZLast > 1.0) {
    insights.push({ text: `Последняя игра выше нормы`, type: 'positive' });
  } else if (champ.damageZLast < -1.0) {
    insights.push({ text: `Последняя игра провальная`, type: 'negative' });
  } else {
    insights.push({ text: `Последняя игра в пределах нормы`, type: 'neutral' });
  }

  // Корреляция CS ↔ победа
  if (champ.csWinCorrelation > 0.5) {
    insights.push({ text: `Фарм сильно влияет на победу (r=${champ.csWinCorrelation.toFixed(2)})`, type: 'positive' });
  } else if (champ.csWinCorrelation > 0.2) {
    insights.push({ text: `Фарм умеренно влияет (r=${champ.csWinCorrelation.toFixed(2)})`, type: 'neutral' });
  } else if (champ.csWinCorrelation > -0.2) {
    insights.push({ text: `Фарм почти не влияет (r=${champ.csWinCorrelation.toFixed(2)})`, type: 'neutral' });
  } else if (champ.csWinCorrelation > -0.5) {
    insights.push({ text: `Обратная связь с фармом (r=${champ.csWinCorrelation.toFixed(2)})`, type: 'warning' });
  } else {
    insights.push({ text: `Сильная обратная связь — фарм вредит (r=${champ.csWinCorrelation.toFixed(2)})`, type: 'negative' });
  }

  // Vision Score
  if (champ.avgVisionPerMin !== null) {
    const v = champ.avgVisionPerMin;
    if (v > 2.0) {
      insights.push({ text: `Отличный обзор (${v.toFixed(1)} вардов/мин)`, type: 'positive' });
    } else if (v > 1.2) {
      insights.push({ text: `Хороший обзор (${v.toFixed(1)}/мин)`, type: 'positive' });
    } else if (v > 0.8) {
      insights.push({ text: `Средний обзор (${v.toFixed(1)}/мин)`, type: 'neutral' });
    } else {
      insights.push({ text: `Низкий обзор (${v.toFixed(1)}/мин)`, type: 'warning' });
    }
  } else {
    insights.push({ text: `Нет данных по обзору`, type: 'neutral' });
  }

  // Первая кровь / смерть
  if (champ.firstBloodTimeAvg !== null) {
    const totalSeconds = Math.round(champ.firstBloodTimeAvg / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
    if (champ.firstBloodTimeAvg < 300) {
      insights.push({ text: `Очень ранняя первая кровь/смерть (${timeStr})`, type: 'warning' });
    } else if (champ.firstBloodTimeAvg < 600) {
      insights.push({ text: `Ранняя активность (${timeStr})`, type: 'neutral' });
    } else {
      insights.push({ text: `Поздняя первая кровь/смерть (${timeStr})`, type: 'neutral' });
    }
  } else {
    insights.push({ text: `Нет данных о первых убийствах`, type: 'neutral' });
  }

  // Смерти по фазам
  if (champ.totalGamesWithTimeline === 0) {
    insights.push({ text: `Нет данных о смертях по фазам`, type: 'neutral' });
  } else {
    const totalDeaths = champ.deathPhases.early + champ.deathPhases.mid + champ.deathPhases.late;
    if (totalDeaths === 0) {
      insights.push({ text: `Нет смертей (отлично)`, type: 'positive' });
    } else {
      const earlyPct = Math.round((champ.deathPhases.early / totalDeaths) * 100);
      const midPct = Math.round((champ.deathPhases.mid / totalDeaths) * 100);
      const latePct = Math.round((champ.deathPhases.late / totalDeaths) * 100);
      const phaseText = `Смерти: ${earlyPct}% ранняя, ${midPct}% мид, ${latePct}% лейт`;
      if (earlyPct > 50) {
        insights.push({ text: phaseText + ` — много в ранней`, type: 'warning' });
      } else if (latePct > 50) {
        insights.push({ text: phaseText + ` — много в лейте`, type: 'warning' });
      } else {
        insights.push({ text: phaseText, type: 'neutral' });
      }
    }
  }
  // Топ / Боттом урон
  if (champ.topDamageWinrate !== null) {
    if (champ.topDamageWinrate > 60) {
      insights.push({ text: `Лучший по урону — винрейт ${champ.topDamageWinrate}% (тащите)`, type: 'positive' });
    } else if (champ.topDamageWinrate > 40) {
      insights.push({ text: `Лучший по урону — винрейт ${champ.topDamageWinrate}%`, type: 'neutral' });
    } else {
      insights.push({ text: `Даже будучи лучшим по урону, винрейт низкий (${champ.topDamageWinrate}%)`, type: 'warning' });
    }
  } else {
    insights.push({ text: `Нет данных о лидерстве по урону`, type: 'neutral' });
  }

  if (champ.bottomDamageWinrate !== null) {
    if (champ.bottomDamageWinrate < 30) {
      insights.push({ text: `Худший по урону — винрейт ${champ.bottomDamageWinrate}%`, type: 'negative' });
    } else if (champ.bottomDamageWinrate > 50) {
      insights.push({ text: `Даже худшим по урону винрейт ${champ.bottomDamageWinrate}%`, type: 'positive' });
    } else {
      insights.push({ text: `Худший по урону — винрейт ${champ.bottomDamageWinrate}%`, type: 'neutral' });
    }
  } else {
    insights.push({ text: `Нет данных о худшем уроне`, type: 'neutral' });
  }

  return insights;
};

const ChampCard = ({ champion }: ChampionProps) => {
  const [expanded, setExpanded] = useState(false);
  const insights = generateInsights(champion);

  return (
    <Pressable onPress={() => setExpanded(!expanded)}>
      <CardWrapperShadow radius={16}>
        <View className="bg-dark-2 w-full min-h-40 rounded-2xl p-2">
          <View className="flex-row gap-2">
            <View className="flex-column gap-2">
              <View
                style={{
                  justifyContent: 'center',
                  height: imageSize,
                  width: imageSize,
                  overflow: 'hidden',
                  borderTopLeftRadius: 12,
                  borderWidth: 1,
                  borderColor: '#696969',
                }}
              >
                <ImageContainer
                  src={DDragon.getChampionIcon(champion.champion)}
                  style={styles.Icons}
                />
              </View>
              <View className="flex-row gap-1">
                {champion.recent.map((match, index) => (
                  <View
                    key={index}
                    style={{
                      borderWidth: 1,
                      width: 17,
                      height: 17,
                      backgroundColor: match === 'W' ? '#00AA00' : '#AA0000',
                    }}
                  >
                    <Text className="text-center font-bold text-sm m-auto">
                      {match === 'W' ? 'W' : 'L'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
            <View className="bg-dark-3 flex-1 rounded-r-2xl p-2">
              <View className="flex-row">
                <Text className="text-dark-7" style={styles.PrimaryText}>
                  {champion.champion}
                </Text>
                <Text style={{ ...styles.SpecialText, marginLeft: 10 }}>
                  {champion.winrate}% ({champion.wins}W-{champion.losses}L)
                </Text>
              </View>
              <Text style={styles.SecondaryText}>
                KDA: {champion.avgKills}/{champion.avgDeaths}/{champion.avgAssists}
              </Text>
              <Text style={styles.SecondaryText}>CS: {champion.avgCs}</Text>
              <Text style={styles.SecondaryText}>
                AVG DMG: {(champion.avgDamage / 1000).toFixed(1)}k
              </Text>
              <Text style={styles.SecondaryText}>GAMES: {champion.games}</Text>
            </View>
          </View>

          {expanded && (
            <View className="mt-3">
              {/* Числовые баджи */}
              <View className="flex-row flex-wrap gap-2 mb-3">
                {[
                  { label: 'Медиана', value: (champion.damageMedian / 1000).toFixed(1) + 'k' },
                  { label: '± урона', value: champion.damageStd.toString() },
                  {
                    label: 'Q1–Q3',
                    value: `${(champion.damageIqr[0] / 1000).toFixed(1)}k–${(champion.damageIqr[1] / 1000).toFixed(1)}k`,
                  },
                  { label: 'Тренд', value: (champion.damageEwma / 1000).toFixed(1) + 'k' },
                  { label: 'Z-последней', value: champion.damageZLast.toFixed(2) },
                  { label: 'CS↔Победа', value: champion.csWinCorrelation.toFixed(2) },
                  ...(champion.avgVisionPerMin !== null
                    ? [{ label: 'Вижн/мин', value: champion.avgVisionPerMin.toFixed(1) }]
                    : []),
                  ...(champion.firstBloodTimeAvg !== null
                    ? [
                      {
                        label: '1-я кровь',
                        value: (() => {
                          const totalSec = Math.round(champion.firstBloodTimeAvg / 1000);
                          const m = Math.floor(totalSec / 60);
                          const s = totalSec % 60;
                          return `${m}:${s.toString().padStart(2, '0')}`;
                        })(),
                      },
                    ]
                    : []),
                  ...(champion.topDamageWinrate !== null
                    ? [{ label: 'Винрейт №1 урона', value: champion.topDamageWinrate + '%' }]
                    : []),
                  ...(champion.bottomDamageWinrate !== null
                    ? [{ label: 'Винрейт худ. урона', value: champion.bottomDamageWinrate + '%' }]
                    : []),
                ].map((badge, idx) => (
                  <View key={idx} style={styles.statBadge}>
                    <Text style={styles.statBadgeLabel}>{badge.label}</Text>
                    <Text style={styles.statBadgeValue}>{badge.value}</Text>
                  </View>
                ))}
              </View>

              {/* Карточки выводов */}
              <Text className="text-dark-7 font-bold mb-2">Выводы</Text>
              <View className="flex-row flex-wrap gap-2">
                {insights.map((insight, i) => (
                  <View
                    key={i}
                    style={[
                      styles.insightCard,
                      insight.type === 'positive' && styles.insightPositive,
                      insight.type === 'negative' && styles.insightNegative,
                      insight.type === 'warning' && styles.insightWarning,
                      insight.type === 'neutral' && styles.insightNeutral,
                    ]}
                  >
                    <Text style={styles.insightText}>{insight.text}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </CardWrapperShadow>
    </Pressable>
  );
};

export default ChampCard;

const styles = StyleSheet.create({
  PrimaryText: { fontSize: 18, fontWeight: 'bold', color: '#E0E0E0' },
  SpecialText: { fontSize: 14, color: '#696969', textAlignVertical: 'center' },
  SecondaryText: { fontSize: 12, color: '#696969', textAlignVertical: 'center' },
  Icons: {
    width: imageSize,
    height: imageSize,
    borderColor: '#696969',
    transform: [{ scale: 1.1 }],
  },
  statBadge: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#444',
  },
  statBadgeLabel: { fontSize: 10, color: '#888' },
  statBadgeValue: { fontSize: 13, fontWeight: '600', color: '#DDD' },
  insightCard: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: '80%',
    borderWidth: 1,
  },
  insightPositive: {
    backgroundColor: 'rgba(0, 170, 0, 0.15)',
    borderColor: 'rgba(0, 170, 0, 0.4)',
  },
  insightNegative: {
    backgroundColor: 'rgba(170, 0, 0, 0.15)',
    borderColor: 'rgba(170, 0, 0, 0.4)',
  },
  insightWarning: {
    backgroundColor: 'rgba(255, 170, 0, 0.15)',
    borderColor: 'rgba(255, 170, 0, 0.4)',
  },
  insightNeutral: {
    backgroundColor: 'rgba(150, 150, 150, 0.15)',
    borderColor: 'rgba(150, 150, 150, 0.4)',
  },
  insightText: { fontSize: 12, color: '#EEE', fontWeight: '500' },
});
