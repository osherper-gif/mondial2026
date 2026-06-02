import type { Match } from '../types';

export interface TeamIntelligence {
  fifaRanking: number | null;
  lastFive: string[];
  goalsFor: number | null;
  goalsAgainst: number | null;
}

export const WORLD_CUP_2026_MATCHES: Match[] = [
  {
    "id": "M001",
    "matchId": "M001",
    "stage": "group",
    "group": "Group A",
    "roundLabel": "Group A",
    "kickoffAt": "2026-06-11T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-11T19:00:00+00:00",
    "dateTime": "2026-06-11T19:00:00+00:00",
    "stadium": "Estadio Azteca",
    "city": "Mexico City",
    "venue": "Estadio Azteca, Mexico City",
    "homeTeam": {
      "code": "MX",
      "name": "Mexico",
      "flag": "🇲🇽"
    },
    "awayTeam": {
      "code": "RSA",
      "name": "South Africa",
      "flag": "🇿🇦"
    },
    "teamA": {
      "code": "MX",
      "name": "Mexico",
      "flag": "🇲🇽"
    },
    "teamB": {
      "code": "RSA",
      "name": "South Africa",
      "flag": "🇿🇦"
    },
    "status": "open"
  },
  {
    "id": "M002",
    "matchId": "M002",
    "stage": "group",
    "group": "Group A",
    "roundLabel": "Group A",
    "kickoffAt": "2026-06-12T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-12T02:00:00+00:00",
    "dateTime": "2026-06-12T02:00:00+00:00",
    "stadium": "Estadio Akron",
    "city": "Guadalajara",
    "venue": "Estadio Akron, Guadalajara",
    "homeTeam": {
      "code": "KOR",
      "name": "South Korea",
      "flag": "🇰🇷"
    },
    "awayTeam": {
      "code": "CZE",
      "name": "Czech Republic",
      "flag": "🇨🇿"
    },
    "teamA": {
      "code": "KOR",
      "name": "South Korea",
      "flag": "🇰🇷"
    },
    "teamB": {
      "code": "CZE",
      "name": "Czech Republic",
      "flag": "🇨🇿"
    },
    "status": "open"
  },
  {
    "id": "M003",
    "matchId": "M003",
    "stage": "group",
    "group": "Group B",
    "roundLabel": "Group B",
    "kickoffAt": "2026-06-12T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-12T19:00:00+00:00",
    "dateTime": "2026-06-12T19:00:00+00:00",
    "stadium": "BMO Field",
    "city": "Toronto",
    "venue": "BMO Field, Toronto",
    "homeTeam": {
      "code": "CA",
      "name": "Canada",
      "flag": "🇨🇦"
    },
    "awayTeam": {
      "code": "BIH",
      "name": "Bosnia and Herzegovina",
      "flag": "🇧🇦"
    },
    "teamA": {
      "code": "CA",
      "name": "Canada",
      "flag": "🇨🇦"
    },
    "teamB": {
      "code": "BIH",
      "name": "Bosnia and Herzegovina",
      "flag": "🇧🇦"
    },
    "status": "open"
  },
  {
    "id": "M004",
    "matchId": "M004",
    "stage": "group",
    "group": "Group D",
    "roundLabel": "Group D",
    "kickoffAt": "2026-06-13T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-13T01:00:00+00:00",
    "dateTime": "2026-06-13T01:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "USA",
      "name": "United States",
      "flag": "🇺🇸"
    },
    "awayTeam": {
      "code": "PY",
      "name": "Paraguay",
      "flag": "🇵🇾"
    },
    "teamA": {
      "code": "USA",
      "name": "United States",
      "flag": "🇺🇸"
    },
    "teamB": {
      "code": "PY",
      "name": "Paraguay",
      "flag": "🇵🇾"
    },
    "status": "open"
  },
  {
    "id": "M005",
    "matchId": "M005",
    "stage": "group",
    "group": "Group C",
    "roundLabel": "Group C",
    "kickoffAt": "2026-06-14T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-14T01:00:00+00:00",
    "dateTime": "2026-06-14T01:00:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "HT",
      "name": "Haiti",
      "flag": "🇭🇹"
    },
    "awayTeam": {
      "code": "S",
      "name": "Scotland",
      "flag": "??"
    },
    "teamA": {
      "code": "HT",
      "name": "Haiti",
      "flag": "🇭🇹"
    },
    "teamB": {
      "code": "S",
      "name": "Scotland",
      "flag": "??"
    },
    "status": "open"
  },
  {
    "id": "M006",
    "matchId": "M006",
    "stage": "group",
    "group": "Group D",
    "roundLabel": "Group D",
    "kickoffAt": "2026-06-14T04:00:00+00:00",
    "predictionDeadlineAt": "2026-06-14T04:00:00+00:00",
    "dateTime": "2026-06-14T04:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "AU",
      "name": "Australia",
      "flag": "🇦🇺"
    },
    "awayTeam": {
      "code": "TR",
      "name": "Turkey",
      "flag": "🇹🇷"
    },
    "teamA": {
      "code": "AU",
      "name": "Australia",
      "flag": "🇦🇺"
    },
    "teamB": {
      "code": "TR",
      "name": "Turkey",
      "flag": "🇹🇷"
    },
    "status": "open"
  },
  {
    "id": "M007",
    "matchId": "M007",
    "stage": "group",
    "group": "Group C",
    "roundLabel": "Group C",
    "kickoffAt": "2026-06-13T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-13T22:00:00+00:00",
    "dateTime": "2026-06-13T22:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "BR",
      "name": "Brazil",
      "flag": "🇧🇷"
    },
    "awayTeam": {
      "code": "MA",
      "name": "Morocco",
      "flag": "🇲🇦"
    },
    "teamA": {
      "code": "BR",
      "name": "Brazil",
      "flag": "🇧🇷"
    },
    "teamB": {
      "code": "MA",
      "name": "Morocco",
      "flag": "🇲🇦"
    },
    "status": "open"
  },
  {
    "id": "M008",
    "matchId": "M008",
    "stage": "group",
    "group": "Group B",
    "roundLabel": "Group B",
    "kickoffAt": "2026-06-13T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-13T19:00:00+00:00",
    "dateTime": "2026-06-13T19:00:00+00:00",
    "stadium": "Levi's Stadium",
    "city": "San Francisco Bay Area",
    "venue": "Levi's Stadium, San Francisco Bay Area",
    "homeTeam": {
      "code": "QA",
      "name": "Qatar",
      "flag": "🇶🇦"
    },
    "awayTeam": {
      "code": "CH",
      "name": "Switzerland",
      "flag": "🇨🇭"
    },
    "teamA": {
      "code": "QA",
      "name": "Qatar",
      "flag": "🇶🇦"
    },
    "teamB": {
      "code": "CH",
      "name": "Switzerland",
      "flag": "🇨🇭"
    },
    "status": "open"
  },
  {
    "id": "M009",
    "matchId": "M009",
    "stage": "group",
    "group": "Group E",
    "roundLabel": "Group E",
    "kickoffAt": "2026-06-14T23:00:00+00:00",
    "predictionDeadlineAt": "2026-06-14T23:00:00+00:00",
    "dateTime": "2026-06-14T23:00:00+00:00",
    "stadium": "Lincoln Financial Field",
    "city": "Philadelphia",
    "venue": "Lincoln Financial Field, Philadelphia",
    "homeTeam": {
      "code": "CIV",
      "name": "Ivory Coast",
      "flag": "🇨🇮"
    },
    "awayTeam": {
      "code": "EC",
      "name": "Ecuador",
      "flag": "🇪🇨"
    },
    "teamA": {
      "code": "CIV",
      "name": "Ivory Coast",
      "flag": "🇨🇮"
    },
    "teamB": {
      "code": "EC",
      "name": "Ecuador",
      "flag": "🇪🇨"
    },
    "status": "open"
  },
  {
    "id": "M010",
    "matchId": "M010",
    "stage": "group",
    "group": "Group E",
    "roundLabel": "Group E",
    "kickoffAt": "2026-06-14T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-14T17:00:00+00:00",
    "dateTime": "2026-06-14T17:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "DE",
      "name": "Germany",
      "flag": "🇩🇪"
    },
    "awayTeam": {
      "code": "CW",
      "name": "Cura?ao",
      "flag": "🇨🇼"
    },
    "teamA": {
      "code": "DE",
      "name": "Germany",
      "flag": "🇩🇪"
    },
    "teamB": {
      "code": "CW",
      "name": "Cura?ao",
      "flag": "🇨🇼"
    },
    "status": "open"
  },
  {
    "id": "M011",
    "matchId": "M011",
    "stage": "group",
    "group": "Group F",
    "roundLabel": "Group F",
    "kickoffAt": "2026-06-14T20:00:00+00:00",
    "predictionDeadlineAt": "2026-06-14T20:00:00+00:00",
    "dateTime": "2026-06-14T20:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "NL",
      "name": "Netherlands",
      "flag": "🇳🇱"
    },
    "awayTeam": {
      "code": "JP",
      "name": "Japan",
      "flag": "🇯🇵"
    },
    "teamA": {
      "code": "NL",
      "name": "Netherlands",
      "flag": "🇳🇱"
    },
    "teamB": {
      "code": "JP",
      "name": "Japan",
      "flag": "🇯🇵"
    },
    "status": "open"
  },
  {
    "id": "M012",
    "matchId": "M012",
    "stage": "group",
    "group": "Group F",
    "roundLabel": "Group F",
    "kickoffAt": "2026-06-15T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-15T02:00:00+00:00",
    "dateTime": "2026-06-15T02:00:00+00:00",
    "stadium": "Estadio BBVA",
    "city": "Monterrey",
    "venue": "Estadio BBVA, Monterrey",
    "homeTeam": {
      "code": "SE",
      "name": "Sweden",
      "flag": "🇸🇪"
    },
    "awayTeam": {
      "code": "TN",
      "name": "Tunisia",
      "flag": "🇹🇳"
    },
    "teamA": {
      "code": "SE",
      "name": "Sweden",
      "flag": "🇸🇪"
    },
    "teamB": {
      "code": "TN",
      "name": "Tunisia",
      "flag": "🇹🇳"
    },
    "status": "open"
  },
  {
    "id": "M013",
    "matchId": "M013",
    "stage": "group",
    "group": "Group H",
    "roundLabel": "Group H",
    "kickoffAt": "2026-06-15T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-15T22:00:00+00:00",
    "dateTime": "2026-06-15T22:00:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "KSA",
      "name": "Saudi Arabia",
      "flag": "🇸🇦"
    },
    "awayTeam": {
      "code": "UY",
      "name": "Uruguay",
      "flag": "🇺🇾"
    },
    "teamA": {
      "code": "KSA",
      "name": "Saudi Arabia",
      "flag": "🇸🇦"
    },
    "teamB": {
      "code": "UY",
      "name": "Uruguay",
      "flag": "🇺🇾"
    },
    "status": "open"
  },
  {
    "id": "M014",
    "matchId": "M014",
    "stage": "group",
    "group": "Group H",
    "roundLabel": "Group H",
    "kickoffAt": "2026-06-15T16:00:00+00:00",
    "predictionDeadlineAt": "2026-06-15T16:00:00+00:00",
    "dateTime": "2026-06-15T16:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "ES",
      "name": "Spain",
      "flag": "🇪🇸"
    },
    "awayTeam": {
      "code": "CPV",
      "name": "Cape Verde",
      "flag": "🇨🇻"
    },
    "teamA": {
      "code": "ES",
      "name": "Spain",
      "flag": "🇪🇸"
    },
    "teamB": {
      "code": "CPV",
      "name": "Cape Verde",
      "flag": "🇨🇻"
    },
    "status": "open"
  },
  {
    "id": "M015",
    "matchId": "M015",
    "stage": "group",
    "group": "Group G",
    "roundLabel": "Group G",
    "kickoffAt": "2026-06-16T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-16T01:00:00+00:00",
    "dateTime": "2026-06-16T01:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "IR",
      "name": "Iran",
      "flag": "🇮🇷"
    },
    "awayTeam": {
      "code": "NZL",
      "name": "New Zealand",
      "flag": "🇳🇿"
    },
    "teamA": {
      "code": "IR",
      "name": "Iran",
      "flag": "🇮🇷"
    },
    "teamB": {
      "code": "NZL",
      "name": "New Zealand",
      "flag": "🇳🇿"
    },
    "status": "open"
  },
  {
    "id": "M016",
    "matchId": "M016",
    "stage": "group",
    "group": "Group G",
    "roundLabel": "Group G",
    "kickoffAt": "2026-06-15T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-15T19:00:00+00:00",
    "dateTime": "2026-06-15T19:00:00+00:00",
    "stadium": "Lumen Field",
    "city": "Seattle",
    "venue": "Lumen Field, Seattle",
    "homeTeam": {
      "code": "BE",
      "name": "Belgium",
      "flag": "🇧🇪"
    },
    "awayTeam": {
      "code": "EG",
      "name": "Egypt",
      "flag": "🇪🇬"
    },
    "teamA": {
      "code": "BE",
      "name": "Belgium",
      "flag": "🇧🇪"
    },
    "teamB": {
      "code": "EG",
      "name": "Egypt",
      "flag": "🇪🇬"
    },
    "status": "open"
  },
  {
    "id": "M017",
    "matchId": "M017",
    "stage": "group",
    "group": "Group I",
    "roundLabel": "Group I",
    "kickoffAt": "2026-06-16T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-16T19:00:00+00:00",
    "dateTime": "2026-06-16T19:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "FR",
      "name": "France",
      "flag": "🇫🇷"
    },
    "awayTeam": {
      "code": "SN",
      "name": "Senegal",
      "flag": "🇸🇳"
    },
    "teamA": {
      "code": "FR",
      "name": "France",
      "flag": "🇫🇷"
    },
    "teamB": {
      "code": "SN",
      "name": "Senegal",
      "flag": "🇸🇳"
    },
    "status": "open"
  },
  {
    "id": "M018",
    "matchId": "M018",
    "stage": "group",
    "group": "Group I",
    "roundLabel": "Group I",
    "kickoffAt": "2026-06-16T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-16T22:00:00+00:00",
    "dateTime": "2026-06-16T22:00:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "IQ",
      "name": "Iraq",
      "flag": "🇮🇶"
    },
    "awayTeam": {
      "code": "NO",
      "name": "Norway",
      "flag": "🇳🇴"
    },
    "teamA": {
      "code": "IQ",
      "name": "Iraq",
      "flag": "🇮🇶"
    },
    "teamB": {
      "code": "NO",
      "name": "Norway",
      "flag": "🇳🇴"
    },
    "status": "open"
  },
  {
    "id": "M019",
    "matchId": "M019",
    "stage": "group",
    "group": "Group J",
    "roundLabel": "Group J",
    "kickoffAt": "2026-06-17T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-17T01:00:00+00:00",
    "dateTime": "2026-06-17T01:00:00+00:00",
    "stadium": "Arrowhead Stadium",
    "city": "Kansas City",
    "venue": "Arrowhead Stadium, Kansas City",
    "homeTeam": {
      "code": "AR",
      "name": "Argentina",
      "flag": "🇦🇷"
    },
    "awayTeam": {
      "code": "DZ",
      "name": "Algeria",
      "flag": "🇩🇿"
    },
    "teamA": {
      "code": "AR",
      "name": "Argentina",
      "flag": "🇦🇷"
    },
    "teamB": {
      "code": "DZ",
      "name": "Algeria",
      "flag": "🇩🇿"
    },
    "status": "open"
  },
  {
    "id": "M020",
    "matchId": "M020",
    "stage": "group",
    "group": "Group J",
    "roundLabel": "Group J",
    "kickoffAt": "2026-06-17T04:00:00+00:00",
    "predictionDeadlineAt": "2026-06-17T04:00:00+00:00",
    "dateTime": "2026-06-17T04:00:00+00:00",
    "stadium": "Levi's Stadium",
    "city": "San Francisco Bay Area",
    "venue": "Levi's Stadium, San Francisco Bay Area",
    "homeTeam": {
      "code": "AT",
      "name": "Austria",
      "flag": "🇦🇹"
    },
    "awayTeam": {
      "code": "JO",
      "name": "Jordan",
      "flag": "🇯🇴"
    },
    "teamA": {
      "code": "AT",
      "name": "Austria",
      "flag": "🇦🇹"
    },
    "teamB": {
      "code": "JO",
      "name": "Jordan",
      "flag": "🇯🇴"
    },
    "status": "open"
  },
  {
    "id": "M021",
    "matchId": "M021",
    "stage": "group",
    "group": "Group L",
    "roundLabel": "Group L",
    "kickoffAt": "2026-06-17T23:00:00+00:00",
    "predictionDeadlineAt": "2026-06-17T23:00:00+00:00",
    "dateTime": "2026-06-17T23:00:00+00:00",
    "stadium": "BMO Field",
    "city": "Toronto",
    "venue": "BMO Field, Toronto",
    "homeTeam": {
      "code": "GH",
      "name": "Ghana",
      "flag": "🇬🇭"
    },
    "awayTeam": {
      "code": "PA",
      "name": "Panama",
      "flag": "🇵🇦"
    },
    "teamA": {
      "code": "GH",
      "name": "Ghana",
      "flag": "🇬🇭"
    },
    "teamB": {
      "code": "PA",
      "name": "Panama",
      "flag": "🇵🇦"
    },
    "status": "open"
  },
  {
    "id": "M022",
    "matchId": "M022",
    "stage": "group",
    "group": "Group L",
    "roundLabel": "Group L",
    "kickoffAt": "2026-06-17T20:00:00+00:00",
    "predictionDeadlineAt": "2026-06-17T20:00:00+00:00",
    "dateTime": "2026-06-17T20:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "E",
      "name": "England",
      "flag": "??"
    },
    "awayTeam": {
      "code": "HR",
      "name": "Croatia",
      "flag": "🇭🇷"
    },
    "teamA": {
      "code": "E",
      "name": "England",
      "flag": "??"
    },
    "teamB": {
      "code": "HR",
      "name": "Croatia",
      "flag": "🇭🇷"
    },
    "status": "open"
  },
  {
    "id": "M023",
    "matchId": "M023",
    "stage": "group",
    "group": "Group K",
    "roundLabel": "Group K",
    "kickoffAt": "2026-06-17T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-17T17:00:00+00:00",
    "dateTime": "2026-06-17T17:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "PT",
      "name": "Portugal",
      "flag": "🇵🇹"
    },
    "awayTeam": {
      "code": "COD",
      "name": "DR Congo",
      "flag": "🇨🇩"
    },
    "teamA": {
      "code": "PT",
      "name": "Portugal",
      "flag": "🇵🇹"
    },
    "teamB": {
      "code": "COD",
      "name": "DR Congo",
      "flag": "🇨🇩"
    },
    "status": "open"
  },
  {
    "id": "M024",
    "matchId": "M024",
    "stage": "group",
    "group": "Group K",
    "roundLabel": "Group K",
    "kickoffAt": "2026-06-18T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-18T02:00:00+00:00",
    "dateTime": "2026-06-18T02:00:00+00:00",
    "stadium": "Estadio Azteca",
    "city": "Mexico City",
    "venue": "Estadio Azteca, Mexico City",
    "homeTeam": {
      "code": "UZ",
      "name": "Uzbekistan",
      "flag": "🇺🇿"
    },
    "awayTeam": {
      "code": "CO",
      "name": "Colombia",
      "flag": "🇨🇴"
    },
    "teamA": {
      "code": "UZ",
      "name": "Uzbekistan",
      "flag": "🇺🇿"
    },
    "teamB": {
      "code": "CO",
      "name": "Colombia",
      "flag": "🇨🇴"
    },
    "status": "open"
  },
  {
    "id": "M025",
    "matchId": "M025",
    "stage": "group",
    "group": "Group A",
    "roundLabel": "Group A",
    "kickoffAt": "2026-06-18T16:00:00+00:00",
    "predictionDeadlineAt": "2026-06-18T16:00:00+00:00",
    "dateTime": "2026-06-18T16:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "CZE",
      "name": "Czech Republic",
      "flag": "🇨🇿"
    },
    "awayTeam": {
      "code": "RSA",
      "name": "South Africa",
      "flag": "🇿🇦"
    },
    "teamA": {
      "code": "CZE",
      "name": "Czech Republic",
      "flag": "🇨🇿"
    },
    "teamB": {
      "code": "RSA",
      "name": "South Africa",
      "flag": "🇿🇦"
    },
    "status": "open"
  },
  {
    "id": "M026",
    "matchId": "M026",
    "stage": "group",
    "group": "Group B",
    "roundLabel": "Group B",
    "kickoffAt": "2026-06-18T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-18T19:00:00+00:00",
    "dateTime": "2026-06-18T19:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "CH",
      "name": "Switzerland",
      "flag": "🇨🇭"
    },
    "awayTeam": {
      "code": "BIH",
      "name": "Bosnia and Herzegovina",
      "flag": "🇧🇦"
    },
    "teamA": {
      "code": "CH",
      "name": "Switzerland",
      "flag": "🇨🇭"
    },
    "teamB": {
      "code": "BIH",
      "name": "Bosnia and Herzegovina",
      "flag": "🇧🇦"
    },
    "status": "open"
  },
  {
    "id": "M027",
    "matchId": "M027",
    "stage": "group",
    "group": "Group B",
    "roundLabel": "Group B",
    "kickoffAt": "2026-06-18T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-18T22:00:00+00:00",
    "dateTime": "2026-06-18T22:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "CA",
      "name": "Canada",
      "flag": "🇨🇦"
    },
    "awayTeam": {
      "code": "QA",
      "name": "Qatar",
      "flag": "🇶🇦"
    },
    "teamA": {
      "code": "CA",
      "name": "Canada",
      "flag": "🇨🇦"
    },
    "teamB": {
      "code": "QA",
      "name": "Qatar",
      "flag": "🇶🇦"
    },
    "status": "open"
  },
  {
    "id": "M028",
    "matchId": "M028",
    "stage": "group",
    "group": "Group A",
    "roundLabel": "Group A",
    "kickoffAt": "2026-06-19T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-19T01:00:00+00:00",
    "dateTime": "2026-06-19T01:00:00+00:00",
    "stadium": "Estadio Akron",
    "city": "Guadalajara",
    "venue": "Estadio Akron, Guadalajara",
    "homeTeam": {
      "code": "MX",
      "name": "Mexico",
      "flag": "🇲🇽"
    },
    "awayTeam": {
      "code": "KOR",
      "name": "South Korea",
      "flag": "🇰🇷"
    },
    "teamA": {
      "code": "MX",
      "name": "Mexico",
      "flag": "🇲🇽"
    },
    "teamB": {
      "code": "KOR",
      "name": "South Korea",
      "flag": "🇰🇷"
    },
    "status": "open"
  },
  {
    "id": "M029",
    "matchId": "M029",
    "stage": "group",
    "group": "Group C",
    "roundLabel": "Group C",
    "kickoffAt": "2026-06-20T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-20T01:00:00+00:00",
    "dateTime": "2026-06-20T01:00:00+00:00",
    "stadium": "Lincoln Financial Field",
    "city": "Philadelphia",
    "venue": "Lincoln Financial Field, Philadelphia",
    "homeTeam": {
      "code": "BR",
      "name": "Brazil",
      "flag": "🇧🇷"
    },
    "awayTeam": {
      "code": "HT",
      "name": "Haiti",
      "flag": "🇭🇹"
    },
    "teamA": {
      "code": "BR",
      "name": "Brazil",
      "flag": "🇧🇷"
    },
    "teamB": {
      "code": "HT",
      "name": "Haiti",
      "flag": "🇭🇹"
    },
    "status": "open"
  },
  {
    "id": "M030",
    "matchId": "M030",
    "stage": "group",
    "group": "Group C",
    "roundLabel": "Group C",
    "kickoffAt": "2026-06-19T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-19T22:00:00+00:00",
    "dateTime": "2026-06-19T22:00:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "S",
      "name": "Scotland",
      "flag": "??"
    },
    "awayTeam": {
      "code": "MA",
      "name": "Morocco",
      "flag": "🇲🇦"
    },
    "teamA": {
      "code": "S",
      "name": "Scotland",
      "flag": "??"
    },
    "teamB": {
      "code": "MA",
      "name": "Morocco",
      "flag": "🇲🇦"
    },
    "status": "open"
  },
  {
    "id": "M031",
    "matchId": "M031",
    "stage": "group",
    "group": "Group D",
    "roundLabel": "Group D",
    "kickoffAt": "2026-06-20T03:00:00+00:00",
    "predictionDeadlineAt": "2026-06-20T03:00:00+00:00",
    "dateTime": "2026-06-20T03:00:00+00:00",
    "stadium": "Levi's Stadium",
    "city": "San Francisco Bay Area",
    "venue": "Levi's Stadium, San Francisco Bay Area",
    "homeTeam": {
      "code": "TR",
      "name": "Turkey",
      "flag": "🇹🇷"
    },
    "awayTeam": {
      "code": "PY",
      "name": "Paraguay",
      "flag": "🇵🇾"
    },
    "teamA": {
      "code": "TR",
      "name": "Turkey",
      "flag": "🇹🇷"
    },
    "teamB": {
      "code": "PY",
      "name": "Paraguay",
      "flag": "🇵🇾"
    },
    "status": "open"
  },
  {
    "id": "M032",
    "matchId": "M032",
    "stage": "group",
    "group": "Group D",
    "roundLabel": "Group D",
    "kickoffAt": "2026-06-19T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-19T19:00:00+00:00",
    "dateTime": "2026-06-19T19:00:00+00:00",
    "stadium": "Lumen Field",
    "city": "Seattle",
    "venue": "Lumen Field, Seattle",
    "homeTeam": {
      "code": "USA",
      "name": "United States",
      "flag": "🇺🇸"
    },
    "awayTeam": {
      "code": "AU",
      "name": "Australia",
      "flag": "🇦🇺"
    },
    "teamA": {
      "code": "USA",
      "name": "United States",
      "flag": "🇺🇸"
    },
    "teamB": {
      "code": "AU",
      "name": "Australia",
      "flag": "🇦🇺"
    },
    "status": "open"
  },
  {
    "id": "M033",
    "matchId": "M033",
    "stage": "group",
    "group": "Group E",
    "roundLabel": "Group E",
    "kickoffAt": "2026-06-20T20:00:00+00:00",
    "predictionDeadlineAt": "2026-06-20T20:00:00+00:00",
    "dateTime": "2026-06-20T20:00:00+00:00",
    "stadium": "BMO Field",
    "city": "Toronto",
    "venue": "BMO Field, Toronto",
    "homeTeam": {
      "code": "DE",
      "name": "Germany",
      "flag": "🇩🇪"
    },
    "awayTeam": {
      "code": "CIV",
      "name": "Ivory Coast",
      "flag": "🇨🇮"
    },
    "teamA": {
      "code": "DE",
      "name": "Germany",
      "flag": "🇩🇪"
    },
    "teamB": {
      "code": "CIV",
      "name": "Ivory Coast",
      "flag": "🇨🇮"
    },
    "status": "open"
  },
  {
    "id": "M034",
    "matchId": "M034",
    "stage": "group",
    "group": "Group E",
    "roundLabel": "Group E",
    "kickoffAt": "2026-06-21T00:00:00+00:00",
    "predictionDeadlineAt": "2026-06-21T00:00:00+00:00",
    "dateTime": "2026-06-21T00:00:00+00:00",
    "stadium": "Arrowhead Stadium",
    "city": "Kansas City",
    "venue": "Arrowhead Stadium, Kansas City",
    "homeTeam": {
      "code": "EC",
      "name": "Ecuador",
      "flag": "🇪🇨"
    },
    "awayTeam": {
      "code": "CW",
      "name": "Cura?ao",
      "flag": "🇨🇼"
    },
    "teamA": {
      "code": "EC",
      "name": "Ecuador",
      "flag": "🇪🇨"
    },
    "teamB": {
      "code": "CW",
      "name": "Cura?ao",
      "flag": "🇨🇼"
    },
    "status": "open"
  },
  {
    "id": "M035",
    "matchId": "M035",
    "stage": "group",
    "group": "Group F",
    "roundLabel": "Group F",
    "kickoffAt": "2026-06-20T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-20T17:00:00+00:00",
    "dateTime": "2026-06-20T17:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "NL",
      "name": "Netherlands",
      "flag": "🇳🇱"
    },
    "awayTeam": {
      "code": "SE",
      "name": "Sweden",
      "flag": "🇸🇪"
    },
    "teamA": {
      "code": "NL",
      "name": "Netherlands",
      "flag": "🇳🇱"
    },
    "teamB": {
      "code": "SE",
      "name": "Sweden",
      "flag": "🇸🇪"
    },
    "status": "open"
  },
  {
    "id": "M036",
    "matchId": "M036",
    "stage": "group",
    "group": "Group F",
    "roundLabel": "Group F",
    "kickoffAt": "2026-06-21T04:00:00+00:00",
    "predictionDeadlineAt": "2026-06-21T04:00:00+00:00",
    "dateTime": "2026-06-21T04:00:00+00:00",
    "stadium": "Estadio BBVA",
    "city": "Monterrey",
    "venue": "Estadio BBVA, Monterrey",
    "homeTeam": {
      "code": "TN",
      "name": "Tunisia",
      "flag": "🇹🇳"
    },
    "awayTeam": {
      "code": "JP",
      "name": "Japan",
      "flag": "🇯🇵"
    },
    "teamA": {
      "code": "TN",
      "name": "Tunisia",
      "flag": "🇹🇳"
    },
    "teamB": {
      "code": "JP",
      "name": "Japan",
      "flag": "🇯🇵"
    },
    "status": "open"
  },
  {
    "id": "M037",
    "matchId": "M037",
    "stage": "group",
    "group": "Group H",
    "roundLabel": "Group H",
    "kickoffAt": "2026-06-21T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-21T22:00:00+00:00",
    "dateTime": "2026-06-21T22:00:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "UY",
      "name": "Uruguay",
      "flag": "🇺🇾"
    },
    "awayTeam": {
      "code": "CPV",
      "name": "Cape Verde",
      "flag": "🇨🇻"
    },
    "teamA": {
      "code": "UY",
      "name": "Uruguay",
      "flag": "🇺🇾"
    },
    "teamB": {
      "code": "CPV",
      "name": "Cape Verde",
      "flag": "🇨🇻"
    },
    "status": "open"
  },
  {
    "id": "M038",
    "matchId": "M038",
    "stage": "group",
    "group": "Group H",
    "roundLabel": "Group H",
    "kickoffAt": "2026-06-21T16:00:00+00:00",
    "predictionDeadlineAt": "2026-06-21T16:00:00+00:00",
    "dateTime": "2026-06-21T16:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "ES",
      "name": "Spain",
      "flag": "🇪🇸"
    },
    "awayTeam": {
      "code": "KSA",
      "name": "Saudi Arabia",
      "flag": "🇸🇦"
    },
    "teamA": {
      "code": "ES",
      "name": "Spain",
      "flag": "🇪🇸"
    },
    "teamB": {
      "code": "KSA",
      "name": "Saudi Arabia",
      "flag": "🇸🇦"
    },
    "status": "open"
  },
  {
    "id": "M039",
    "matchId": "M039",
    "stage": "group",
    "group": "Group G",
    "roundLabel": "Group G",
    "kickoffAt": "2026-06-21T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-21T19:00:00+00:00",
    "dateTime": "2026-06-21T19:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "BE",
      "name": "Belgium",
      "flag": "🇧🇪"
    },
    "awayTeam": {
      "code": "IR",
      "name": "Iran",
      "flag": "🇮🇷"
    },
    "teamA": {
      "code": "BE",
      "name": "Belgium",
      "flag": "🇧🇪"
    },
    "teamB": {
      "code": "IR",
      "name": "Iran",
      "flag": "🇮🇷"
    },
    "status": "open"
  },
  {
    "id": "M040",
    "matchId": "M040",
    "stage": "group",
    "group": "Group G",
    "roundLabel": "Group G",
    "kickoffAt": "2026-06-22T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-22T01:00:00+00:00",
    "dateTime": "2026-06-22T01:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "NZL",
      "name": "New Zealand",
      "flag": "🇳🇿"
    },
    "awayTeam": {
      "code": "EG",
      "name": "Egypt",
      "flag": "🇪🇬"
    },
    "teamA": {
      "code": "NZL",
      "name": "New Zealand",
      "flag": "🇳🇿"
    },
    "teamB": {
      "code": "EG",
      "name": "Egypt",
      "flag": "🇪🇬"
    },
    "status": "open"
  },
  {
    "id": "M041",
    "matchId": "M041",
    "stage": "group",
    "group": "Group I",
    "roundLabel": "Group I",
    "kickoffAt": "2026-06-23T00:00:00+00:00",
    "predictionDeadlineAt": "2026-06-23T00:00:00+00:00",
    "dateTime": "2026-06-23T00:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "NO",
      "name": "Norway",
      "flag": "🇳🇴"
    },
    "awayTeam": {
      "code": "SN",
      "name": "Senegal",
      "flag": "🇸🇳"
    },
    "teamA": {
      "code": "NO",
      "name": "Norway",
      "flag": "🇳🇴"
    },
    "teamB": {
      "code": "SN",
      "name": "Senegal",
      "flag": "🇸🇳"
    },
    "status": "open"
  },
  {
    "id": "M042",
    "matchId": "M042",
    "stage": "group",
    "group": "Group I",
    "roundLabel": "Group I",
    "kickoffAt": "2026-06-22T21:00:00+00:00",
    "predictionDeadlineAt": "2026-06-22T21:00:00+00:00",
    "dateTime": "2026-06-22T21:00:00+00:00",
    "stadium": "Lincoln Financial Field",
    "city": "Philadelphia",
    "venue": "Lincoln Financial Field, Philadelphia",
    "homeTeam": {
      "code": "FR",
      "name": "France",
      "flag": "🇫🇷"
    },
    "awayTeam": {
      "code": "IQ",
      "name": "Iraq",
      "flag": "🇮🇶"
    },
    "teamA": {
      "code": "FR",
      "name": "France",
      "flag": "🇫🇷"
    },
    "teamB": {
      "code": "IQ",
      "name": "Iraq",
      "flag": "🇮🇶"
    },
    "status": "open"
  },
  {
    "id": "M043",
    "matchId": "M043",
    "stage": "group",
    "group": "Group J",
    "roundLabel": "Group J",
    "kickoffAt": "2026-06-22T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-22T17:00:00+00:00",
    "dateTime": "2026-06-22T17:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "AR",
      "name": "Argentina",
      "flag": "🇦🇷"
    },
    "awayTeam": {
      "code": "AT",
      "name": "Austria",
      "flag": "🇦🇹"
    },
    "teamA": {
      "code": "AR",
      "name": "Argentina",
      "flag": "🇦🇷"
    },
    "teamB": {
      "code": "AT",
      "name": "Austria",
      "flag": "🇦🇹"
    },
    "status": "open"
  },
  {
    "id": "M044",
    "matchId": "M044",
    "stage": "group",
    "group": "Group J",
    "roundLabel": "Group J",
    "kickoffAt": "2026-06-23T03:00:00+00:00",
    "predictionDeadlineAt": "2026-06-23T03:00:00+00:00",
    "dateTime": "2026-06-23T03:00:00+00:00",
    "stadium": "Levi's Stadium",
    "city": "San Francisco Bay Area",
    "venue": "Levi's Stadium, San Francisco Bay Area",
    "homeTeam": {
      "code": "JO",
      "name": "Jordan",
      "flag": "🇯🇴"
    },
    "awayTeam": {
      "code": "DZ",
      "name": "Algeria",
      "flag": "🇩🇿"
    },
    "teamA": {
      "code": "JO",
      "name": "Jordan",
      "flag": "🇯🇴"
    },
    "teamB": {
      "code": "DZ",
      "name": "Algeria",
      "flag": "🇩🇿"
    },
    "status": "open"
  },
  {
    "id": "M045",
    "matchId": "M045",
    "stage": "group",
    "group": "Group L",
    "roundLabel": "Group L",
    "kickoffAt": "2026-06-23T20:00:00+00:00",
    "predictionDeadlineAt": "2026-06-23T20:00:00+00:00",
    "dateTime": "2026-06-23T20:00:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "E",
      "name": "England",
      "flag": "??"
    },
    "awayTeam": {
      "code": "GH",
      "name": "Ghana",
      "flag": "🇬🇭"
    },
    "teamA": {
      "code": "E",
      "name": "England",
      "flag": "??"
    },
    "teamB": {
      "code": "GH",
      "name": "Ghana",
      "flag": "🇬🇭"
    },
    "status": "open"
  },
  {
    "id": "M046",
    "matchId": "M046",
    "stage": "group",
    "group": "Group L",
    "roundLabel": "Group L",
    "kickoffAt": "2026-06-23T23:00:00+00:00",
    "predictionDeadlineAt": "2026-06-23T23:00:00+00:00",
    "dateTime": "2026-06-23T23:00:00+00:00",
    "stadium": "BMO Field",
    "city": "Toronto",
    "venue": "BMO Field, Toronto",
    "homeTeam": {
      "code": "PA",
      "name": "Panama",
      "flag": "🇵🇦"
    },
    "awayTeam": {
      "code": "HR",
      "name": "Croatia",
      "flag": "🇭🇷"
    },
    "teamA": {
      "code": "PA",
      "name": "Panama",
      "flag": "🇵🇦"
    },
    "teamB": {
      "code": "HR",
      "name": "Croatia",
      "flag": "🇭🇷"
    },
    "status": "open"
  },
  {
    "id": "M047",
    "matchId": "M047",
    "stage": "group",
    "group": "Group K",
    "roundLabel": "Group K",
    "kickoffAt": "2026-06-23T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-23T17:00:00+00:00",
    "dateTime": "2026-06-23T17:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "PT",
      "name": "Portugal",
      "flag": "🇵🇹"
    },
    "awayTeam": {
      "code": "UZ",
      "name": "Uzbekistan",
      "flag": "🇺🇿"
    },
    "teamA": {
      "code": "PT",
      "name": "Portugal",
      "flag": "🇵🇹"
    },
    "teamB": {
      "code": "UZ",
      "name": "Uzbekistan",
      "flag": "🇺🇿"
    },
    "status": "open"
  },
  {
    "id": "M048",
    "matchId": "M048",
    "stage": "group",
    "group": "Group K",
    "roundLabel": "Group K",
    "kickoffAt": "2026-06-24T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-24T02:00:00+00:00",
    "dateTime": "2026-06-24T02:00:00+00:00",
    "stadium": "Estadio Akron",
    "city": "Guadalajara",
    "venue": "Estadio Akron, Guadalajara",
    "homeTeam": {
      "code": "CO",
      "name": "Colombia",
      "flag": "🇨🇴"
    },
    "awayTeam": {
      "code": "COD",
      "name": "DR Congo",
      "flag": "🇨🇩"
    },
    "teamA": {
      "code": "CO",
      "name": "Colombia",
      "flag": "🇨🇴"
    },
    "teamB": {
      "code": "COD",
      "name": "DR Congo",
      "flag": "🇨🇩"
    },
    "status": "open"
  },
  {
    "id": "M049",
    "matchId": "M049",
    "stage": "group",
    "group": "Group C",
    "roundLabel": "Group C",
    "kickoffAt": "2026-06-24T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-24T22:00:00+00:00",
    "dateTime": "2026-06-24T22:00:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "S",
      "name": "Scotland",
      "flag": "??"
    },
    "awayTeam": {
      "code": "BR",
      "name": "Brazil",
      "flag": "🇧🇷"
    },
    "teamA": {
      "code": "S",
      "name": "Scotland",
      "flag": "??"
    },
    "teamB": {
      "code": "BR",
      "name": "Brazil",
      "flag": "🇧🇷"
    },
    "status": "open"
  },
  {
    "id": "M050",
    "matchId": "M050",
    "stage": "group",
    "group": "Group C",
    "roundLabel": "Group C",
    "kickoffAt": "2026-06-24T22:00:00+00:00",
    "predictionDeadlineAt": "2026-06-24T22:00:00+00:00",
    "dateTime": "2026-06-24T22:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "MA",
      "name": "Morocco",
      "flag": "🇲🇦"
    },
    "awayTeam": {
      "code": "HT",
      "name": "Haiti",
      "flag": "🇭🇹"
    },
    "teamA": {
      "code": "MA",
      "name": "Morocco",
      "flag": "🇲🇦"
    },
    "teamB": {
      "code": "HT",
      "name": "Haiti",
      "flag": "🇭🇹"
    },
    "status": "open"
  },
  {
    "id": "M051",
    "matchId": "M051",
    "stage": "group",
    "group": "Group B",
    "roundLabel": "Group B",
    "kickoffAt": "2026-06-24T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-24T19:00:00+00:00",
    "dateTime": "2026-06-24T19:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "CH",
      "name": "Switzerland",
      "flag": "🇨🇭"
    },
    "awayTeam": {
      "code": "CA",
      "name": "Canada",
      "flag": "🇨🇦"
    },
    "teamA": {
      "code": "CH",
      "name": "Switzerland",
      "flag": "🇨🇭"
    },
    "teamB": {
      "code": "CA",
      "name": "Canada",
      "flag": "🇨🇦"
    },
    "status": "open"
  },
  {
    "id": "M052",
    "matchId": "M052",
    "stage": "group",
    "group": "Group B",
    "roundLabel": "Group B",
    "kickoffAt": "2026-06-24T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-24T19:00:00+00:00",
    "dateTime": "2026-06-24T19:00:00+00:00",
    "stadium": "Lumen Field",
    "city": "Seattle",
    "venue": "Lumen Field, Seattle",
    "homeTeam": {
      "code": "BIH",
      "name": "Bosnia and Herzegovina",
      "flag": "🇧🇦"
    },
    "awayTeam": {
      "code": "QA",
      "name": "Qatar",
      "flag": "🇶🇦"
    },
    "teamA": {
      "code": "BIH",
      "name": "Bosnia and Herzegovina",
      "flag": "🇧🇦"
    },
    "teamB": {
      "code": "QA",
      "name": "Qatar",
      "flag": "🇶🇦"
    },
    "status": "open"
  },
  {
    "id": "M053",
    "matchId": "M053",
    "stage": "group",
    "group": "Group A",
    "roundLabel": "Group A",
    "kickoffAt": "2026-06-25T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-25T01:00:00+00:00",
    "dateTime": "2026-06-25T01:00:00+00:00",
    "stadium": "Estadio Azteca",
    "city": "Mexico City",
    "venue": "Estadio Azteca, Mexico City",
    "homeTeam": {
      "code": "CZE",
      "name": "Czech Republic",
      "flag": "🇨🇿"
    },
    "awayTeam": {
      "code": "MX",
      "name": "Mexico",
      "flag": "🇲🇽"
    },
    "teamA": {
      "code": "CZE",
      "name": "Czech Republic",
      "flag": "🇨🇿"
    },
    "teamB": {
      "code": "MX",
      "name": "Mexico",
      "flag": "🇲🇽"
    },
    "status": "open"
  },
  {
    "id": "M054",
    "matchId": "M054",
    "stage": "group",
    "group": "Group A",
    "roundLabel": "Group A",
    "kickoffAt": "2026-06-25T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-25T01:00:00+00:00",
    "dateTime": "2026-06-25T01:00:00+00:00",
    "stadium": "Estadio BBVA",
    "city": "Monterrey",
    "venue": "Estadio BBVA, Monterrey",
    "homeTeam": {
      "code": "RSA",
      "name": "South Africa",
      "flag": "🇿🇦"
    },
    "awayTeam": {
      "code": "KOR",
      "name": "South Korea",
      "flag": "🇰🇷"
    },
    "teamA": {
      "code": "RSA",
      "name": "South Africa",
      "flag": "🇿🇦"
    },
    "teamB": {
      "code": "KOR",
      "name": "South Korea",
      "flag": "🇰🇷"
    },
    "status": "open"
  },
  {
    "id": "M055",
    "matchId": "M055",
    "stage": "group",
    "group": "Group E",
    "roundLabel": "Group E",
    "kickoffAt": "2026-06-25T20:00:00+00:00",
    "predictionDeadlineAt": "2026-06-25T20:00:00+00:00",
    "dateTime": "2026-06-25T20:00:00+00:00",
    "stadium": "Lincoln Financial Field",
    "city": "Philadelphia",
    "venue": "Lincoln Financial Field, Philadelphia",
    "homeTeam": {
      "code": "CW",
      "name": "Cura?ao",
      "flag": "🇨🇼"
    },
    "awayTeam": {
      "code": "CIV",
      "name": "Ivory Coast",
      "flag": "🇨🇮"
    },
    "teamA": {
      "code": "CW",
      "name": "Cura?ao",
      "flag": "🇨🇼"
    },
    "teamB": {
      "code": "CIV",
      "name": "Ivory Coast",
      "flag": "🇨🇮"
    },
    "status": "open"
  },
  {
    "id": "M056",
    "matchId": "M056",
    "stage": "group",
    "group": "Group E",
    "roundLabel": "Group E",
    "kickoffAt": "2026-06-25T20:00:00+00:00",
    "predictionDeadlineAt": "2026-06-25T20:00:00+00:00",
    "dateTime": "2026-06-25T20:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "EC",
      "name": "Ecuador",
      "flag": "🇪🇨"
    },
    "awayTeam": {
      "code": "DE",
      "name": "Germany",
      "flag": "🇩🇪"
    },
    "teamA": {
      "code": "EC",
      "name": "Ecuador",
      "flag": "🇪🇨"
    },
    "teamB": {
      "code": "DE",
      "name": "Germany",
      "flag": "🇩🇪"
    },
    "status": "open"
  },
  {
    "id": "M057",
    "matchId": "M057",
    "stage": "group",
    "group": "Group F",
    "roundLabel": "Group F",
    "kickoffAt": "2026-06-25T23:00:00+00:00",
    "predictionDeadlineAt": "2026-06-25T23:00:00+00:00",
    "dateTime": "2026-06-25T23:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "JP",
      "name": "Japan",
      "flag": "🇯🇵"
    },
    "awayTeam": {
      "code": "SE",
      "name": "Sweden",
      "flag": "🇸🇪"
    },
    "teamA": {
      "code": "JP",
      "name": "Japan",
      "flag": "🇯🇵"
    },
    "teamB": {
      "code": "SE",
      "name": "Sweden",
      "flag": "🇸🇪"
    },
    "status": "open"
  },
  {
    "id": "M058",
    "matchId": "M058",
    "stage": "group",
    "group": "Group F",
    "roundLabel": "Group F",
    "kickoffAt": "2026-06-25T23:00:00+00:00",
    "predictionDeadlineAt": "2026-06-25T23:00:00+00:00",
    "dateTime": "2026-06-25T23:00:00+00:00",
    "stadium": "Arrowhead Stadium",
    "city": "Kansas City",
    "venue": "Arrowhead Stadium, Kansas City",
    "homeTeam": {
      "code": "TN",
      "name": "Tunisia",
      "flag": "🇹🇳"
    },
    "awayTeam": {
      "code": "NL",
      "name": "Netherlands",
      "flag": "🇳🇱"
    },
    "teamA": {
      "code": "TN",
      "name": "Tunisia",
      "flag": "🇹🇳"
    },
    "teamB": {
      "code": "NL",
      "name": "Netherlands",
      "flag": "🇳🇱"
    },
    "status": "open"
  },
  {
    "id": "M059",
    "matchId": "M059",
    "stage": "group",
    "group": "Group D",
    "roundLabel": "Group D",
    "kickoffAt": "2026-06-26T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-26T02:00:00+00:00",
    "dateTime": "2026-06-26T02:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "TR",
      "name": "Turkey",
      "flag": "🇹🇷"
    },
    "awayTeam": {
      "code": "USA",
      "name": "United States",
      "flag": "🇺🇸"
    },
    "teamA": {
      "code": "TR",
      "name": "Turkey",
      "flag": "🇹🇷"
    },
    "teamB": {
      "code": "USA",
      "name": "United States",
      "flag": "🇺🇸"
    },
    "status": "open"
  },
  {
    "id": "M060",
    "matchId": "M060",
    "stage": "group",
    "group": "Group D",
    "roundLabel": "Group D",
    "kickoffAt": "2026-06-26T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-26T02:00:00+00:00",
    "dateTime": "2026-06-26T02:00:00+00:00",
    "stadium": "Levi's Stadium",
    "city": "San Francisco Bay Area",
    "venue": "Levi's Stadium, San Francisco Bay Area",
    "homeTeam": {
      "code": "PY",
      "name": "Paraguay",
      "flag": "🇵🇾"
    },
    "awayTeam": {
      "code": "AU",
      "name": "Australia",
      "flag": "🇦🇺"
    },
    "teamA": {
      "code": "PY",
      "name": "Paraguay",
      "flag": "🇵🇾"
    },
    "teamB": {
      "code": "AU",
      "name": "Australia",
      "flag": "🇦🇺"
    },
    "status": "open"
  },
  {
    "id": "M061",
    "matchId": "M061",
    "stage": "group",
    "group": "Group I",
    "roundLabel": "Group I",
    "kickoffAt": "2026-06-26T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-26T19:00:00+00:00",
    "dateTime": "2026-06-26T19:00:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "NO",
      "name": "Norway",
      "flag": "🇳🇴"
    },
    "awayTeam": {
      "code": "FR",
      "name": "France",
      "flag": "🇫🇷"
    },
    "teamA": {
      "code": "NO",
      "name": "Norway",
      "flag": "🇳🇴"
    },
    "teamB": {
      "code": "FR",
      "name": "France",
      "flag": "🇫🇷"
    },
    "status": "open"
  },
  {
    "id": "M062",
    "matchId": "M062",
    "stage": "group",
    "group": "Group I",
    "roundLabel": "Group I",
    "kickoffAt": "2026-06-26T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-26T19:00:00+00:00",
    "dateTime": "2026-06-26T19:00:00+00:00",
    "stadium": "BMO Field",
    "city": "Toronto",
    "venue": "BMO Field, Toronto",
    "homeTeam": {
      "code": "SN",
      "name": "Senegal",
      "flag": "🇸🇳"
    },
    "awayTeam": {
      "code": "IQ",
      "name": "Iraq",
      "flag": "🇮🇶"
    },
    "teamA": {
      "code": "SN",
      "name": "Senegal",
      "flag": "🇸🇳"
    },
    "teamB": {
      "code": "IQ",
      "name": "Iraq",
      "flag": "🇮🇶"
    },
    "status": "open"
  },
  {
    "id": "M063",
    "matchId": "M063",
    "stage": "group",
    "group": "Group G",
    "roundLabel": "Group G",
    "kickoffAt": "2026-06-27T03:00:00+00:00",
    "predictionDeadlineAt": "2026-06-27T03:00:00+00:00",
    "dateTime": "2026-06-27T03:00:00+00:00",
    "stadium": "Lumen Field",
    "city": "Seattle",
    "venue": "Lumen Field, Seattle",
    "homeTeam": {
      "code": "EG",
      "name": "Egypt",
      "flag": "🇪🇬"
    },
    "awayTeam": {
      "code": "IR",
      "name": "Iran",
      "flag": "🇮🇷"
    },
    "teamA": {
      "code": "EG",
      "name": "Egypt",
      "flag": "🇪🇬"
    },
    "teamB": {
      "code": "IR",
      "name": "Iran",
      "flag": "🇮🇷"
    },
    "status": "open"
  },
  {
    "id": "M064",
    "matchId": "M064",
    "stage": "group",
    "group": "Group G",
    "roundLabel": "Group G",
    "kickoffAt": "2026-06-27T03:00:00+00:00",
    "predictionDeadlineAt": "2026-06-27T03:00:00+00:00",
    "dateTime": "2026-06-27T03:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "NZL",
      "name": "New Zealand",
      "flag": "🇳🇿"
    },
    "awayTeam": {
      "code": "BE",
      "name": "Belgium",
      "flag": "🇧🇪"
    },
    "teamA": {
      "code": "NZL",
      "name": "New Zealand",
      "flag": "🇳🇿"
    },
    "teamB": {
      "code": "BE",
      "name": "Belgium",
      "flag": "🇧🇪"
    },
    "status": "open"
  },
  {
    "id": "M065",
    "matchId": "M065",
    "stage": "group",
    "group": "Group H",
    "roundLabel": "Group H",
    "kickoffAt": "2026-06-27T00:00:00+00:00",
    "predictionDeadlineAt": "2026-06-27T00:00:00+00:00",
    "dateTime": "2026-06-27T00:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "CPV",
      "name": "Cape Verde",
      "flag": "🇨🇻"
    },
    "awayTeam": {
      "code": "KSA",
      "name": "Saudi Arabia",
      "flag": "🇸🇦"
    },
    "teamA": {
      "code": "CPV",
      "name": "Cape Verde",
      "flag": "🇨🇻"
    },
    "teamB": {
      "code": "KSA",
      "name": "Saudi Arabia",
      "flag": "🇸🇦"
    },
    "status": "open"
  },
  {
    "id": "M066",
    "matchId": "M066",
    "stage": "group",
    "group": "Group H",
    "roundLabel": "Group H",
    "kickoffAt": "2026-06-27T00:00:00+00:00",
    "predictionDeadlineAt": "2026-06-27T00:00:00+00:00",
    "dateTime": "2026-06-27T00:00:00+00:00",
    "stadium": "Estadio Akron",
    "city": "Guadalajara",
    "venue": "Estadio Akron, Guadalajara",
    "homeTeam": {
      "code": "UY",
      "name": "Uruguay",
      "flag": "🇺🇾"
    },
    "awayTeam": {
      "code": "ES",
      "name": "Spain",
      "flag": "🇪🇸"
    },
    "teamA": {
      "code": "UY",
      "name": "Uruguay",
      "flag": "🇺🇾"
    },
    "teamB": {
      "code": "ES",
      "name": "Spain",
      "flag": "🇪🇸"
    },
    "status": "open"
  },
  {
    "id": "M067",
    "matchId": "M067",
    "stage": "group",
    "group": "Group L",
    "roundLabel": "Group L",
    "kickoffAt": "2026-06-27T21:00:00+00:00",
    "predictionDeadlineAt": "2026-06-27T21:00:00+00:00",
    "dateTime": "2026-06-27T21:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "PA",
      "name": "Panama",
      "flag": "🇵🇦"
    },
    "awayTeam": {
      "code": "E",
      "name": "England",
      "flag": "??"
    },
    "teamA": {
      "code": "PA",
      "name": "Panama",
      "flag": "🇵🇦"
    },
    "teamB": {
      "code": "E",
      "name": "England",
      "flag": "??"
    },
    "status": "open"
  },
  {
    "id": "M068",
    "matchId": "M068",
    "stage": "group",
    "group": "Group L",
    "roundLabel": "Group L",
    "kickoffAt": "2026-06-27T21:00:00+00:00",
    "predictionDeadlineAt": "2026-06-27T21:00:00+00:00",
    "dateTime": "2026-06-27T21:00:00+00:00",
    "stadium": "Lincoln Financial Field",
    "city": "Philadelphia",
    "venue": "Lincoln Financial Field, Philadelphia",
    "homeTeam": {
      "code": "HR",
      "name": "Croatia",
      "flag": "🇭🇷"
    },
    "awayTeam": {
      "code": "GH",
      "name": "Ghana",
      "flag": "🇬🇭"
    },
    "teamA": {
      "code": "HR",
      "name": "Croatia",
      "flag": "🇭🇷"
    },
    "teamB": {
      "code": "GH",
      "name": "Ghana",
      "flag": "🇬🇭"
    },
    "status": "open"
  },
  {
    "id": "M069",
    "matchId": "M069",
    "stage": "group",
    "group": "Group J",
    "roundLabel": "Group J",
    "kickoffAt": "2026-06-28T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-28T02:00:00+00:00",
    "dateTime": "2026-06-28T02:00:00+00:00",
    "stadium": "Arrowhead Stadium",
    "city": "Kansas City",
    "venue": "Arrowhead Stadium, Kansas City",
    "homeTeam": {
      "code": "DZ",
      "name": "Algeria",
      "flag": "🇩🇿"
    },
    "awayTeam": {
      "code": "AT",
      "name": "Austria",
      "flag": "🇦🇹"
    },
    "teamA": {
      "code": "DZ",
      "name": "Algeria",
      "flag": "🇩🇿"
    },
    "teamB": {
      "code": "AT",
      "name": "Austria",
      "flag": "🇦🇹"
    },
    "status": "open"
  },
  {
    "id": "M070",
    "matchId": "M070",
    "stage": "group",
    "group": "Group J",
    "roundLabel": "Group J",
    "kickoffAt": "2026-06-28T02:00:00+00:00",
    "predictionDeadlineAt": "2026-06-28T02:00:00+00:00",
    "dateTime": "2026-06-28T02:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "JO",
      "name": "Jordan",
      "flag": "🇯🇴"
    },
    "awayTeam": {
      "code": "AR",
      "name": "Argentina",
      "flag": "🇦🇷"
    },
    "teamA": {
      "code": "JO",
      "name": "Jordan",
      "flag": "🇯🇴"
    },
    "teamB": {
      "code": "AR",
      "name": "Argentina",
      "flag": "🇦🇷"
    },
    "status": "open"
  },
  {
    "id": "M071",
    "matchId": "M071",
    "stage": "group",
    "group": "Group K",
    "roundLabel": "Group K",
    "kickoffAt": "2026-06-27T23:30:00+00:00",
    "predictionDeadlineAt": "2026-06-27T23:30:00+00:00",
    "dateTime": "2026-06-27T23:30:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "CO",
      "name": "Colombia",
      "flag": "🇨🇴"
    },
    "awayTeam": {
      "code": "PT",
      "name": "Portugal",
      "flag": "🇵🇹"
    },
    "teamA": {
      "code": "CO",
      "name": "Colombia",
      "flag": "🇨🇴"
    },
    "teamB": {
      "code": "PT",
      "name": "Portugal",
      "flag": "🇵🇹"
    },
    "status": "open"
  },
  {
    "id": "M072",
    "matchId": "M072",
    "stage": "group",
    "group": "Group K",
    "roundLabel": "Group K",
    "kickoffAt": "2026-06-27T23:30:00+00:00",
    "predictionDeadlineAt": "2026-06-27T23:30:00+00:00",
    "dateTime": "2026-06-27T23:30:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "COD",
      "name": "DR Congo",
      "flag": "🇨🇩"
    },
    "awayTeam": {
      "code": "UZ",
      "name": "Uzbekistan",
      "flag": "🇺🇿"
    },
    "teamA": {
      "code": "COD",
      "name": "DR Congo",
      "flag": "🇨🇩"
    },
    "teamB": {
      "code": "UZ",
      "name": "Uzbekistan",
      "flag": "🇺🇿"
    },
    "status": "open"
  },
  {
    "id": "M073",
    "matchId": "M073",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-06-28T19:00:00+00:00",
    "predictionDeadlineAt": "2026-06-28T19:00:00+00:00",
    "dateTime": "2026-06-28T19:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "GAR",
      "name": "Group A runners-up",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GBR",
      "name": "Group B runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GAR",
      "name": "Group A runners-up",
      "flag": "?"
    },
    "teamB": {
      "code": "GBR",
      "name": "Group B runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M074",
    "matchId": "M074",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-06-29T20:30:00+00:00",
    "predictionDeadlineAt": "2026-06-29T20:30:00+00:00",
    "dateTime": "2026-06-29T20:30:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "GEW",
      "name": "Group E winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GAT",
      "name": "Group A/B/C/D/F third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GEW",
      "name": "Group E winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GAT",
      "name": "Group A/B/C/D/F third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M075",
    "matchId": "M075",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-06-30T01:00:00+00:00",
    "predictionDeadlineAt": "2026-06-30T01:00:00+00:00",
    "dateTime": "2026-06-30T01:00:00+00:00",
    "stadium": "Estadio BBVA",
    "city": "Monterrey",
    "venue": "Estadio BBVA, Monterrey",
    "homeTeam": {
      "code": "GFW",
      "name": "Group F winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GCR",
      "name": "Group C runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GFW",
      "name": "Group F winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GCR",
      "name": "Group C runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M076",
    "matchId": "M076",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-06-29T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-29T17:00:00+00:00",
    "dateTime": "2026-06-29T17:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "GCW",
      "name": "Group C winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GFR",
      "name": "Group F runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GCW",
      "name": "Group C winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GFR",
      "name": "Group F runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M077",
    "matchId": "M077",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-06-30T21:00:00+00:00",
    "predictionDeadlineAt": "2026-06-30T21:00:00+00:00",
    "dateTime": "2026-06-30T21:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "GIW",
      "name": "Group I winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GCT",
      "name": "Group C/D/F/G/H third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GIW",
      "name": "Group I winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GCT",
      "name": "Group C/D/F/G/H third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M078",
    "matchId": "M078",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-06-30T17:00:00+00:00",
    "predictionDeadlineAt": "2026-06-30T17:00:00+00:00",
    "dateTime": "2026-06-30T17:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "GER",
      "name": "Group E runners-up",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GIR",
      "name": "Group I runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GER",
      "name": "Group E runners-up",
      "flag": "?"
    },
    "teamB": {
      "code": "GIR",
      "name": "Group I runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M079",
    "matchId": "M079",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-01T01:00:00+00:00",
    "predictionDeadlineAt": "2026-07-01T01:00:00+00:00",
    "dateTime": "2026-07-01T01:00:00+00:00",
    "stadium": "Estadio Azteca",
    "city": "Mexico City",
    "venue": "Estadio Azteca, Mexico City",
    "homeTeam": {
      "code": "GAW",
      "name": "Group A winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GCT",
      "name": "Group C/E/F/H/I third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GAW",
      "name": "Group A winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GCT",
      "name": "Group C/E/F/H/I third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M080",
    "matchId": "M080",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-01T16:00:00+00:00",
    "predictionDeadlineAt": "2026-07-01T16:00:00+00:00",
    "dateTime": "2026-07-01T16:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "GLW",
      "name": "Group L winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GET",
      "name": "Group E/H/I/J/K third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GLW",
      "name": "Group L winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GET",
      "name": "Group E/H/I/J/K third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M081",
    "matchId": "M081",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-02T00:00:00+00:00",
    "predictionDeadlineAt": "2026-07-02T00:00:00+00:00",
    "dateTime": "2026-07-02T00:00:00+00:00",
    "stadium": "Levi's Stadium",
    "city": "San Francisco Bay Area",
    "venue": "Levi's Stadium, San Francisco Bay Area",
    "homeTeam": {
      "code": "GDW",
      "name": "Group D winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GBT",
      "name": "Group B/E/F/I/J third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GDW",
      "name": "Group D winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GBT",
      "name": "Group B/E/F/I/J third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M082",
    "matchId": "M082",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-01T20:00:00+00:00",
    "predictionDeadlineAt": "2026-07-01T20:00:00+00:00",
    "dateTime": "2026-07-01T20:00:00+00:00",
    "stadium": "Lumen Field",
    "city": "Seattle",
    "venue": "Lumen Field, Seattle",
    "homeTeam": {
      "code": "GGW",
      "name": "Group G winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GAT",
      "name": "Group A/E/H/I/J third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GGW",
      "name": "Group G winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GAT",
      "name": "Group A/E/H/I/J third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M083",
    "matchId": "M083",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-02T23:00:00+00:00",
    "predictionDeadlineAt": "2026-07-02T23:00:00+00:00",
    "dateTime": "2026-07-02T23:00:00+00:00",
    "stadium": "BMO Field",
    "city": "Toronto",
    "venue": "BMO Field, Toronto",
    "homeTeam": {
      "code": "GKR",
      "name": "Group K runners-up",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GLR",
      "name": "Group L runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GKR",
      "name": "Group K runners-up",
      "flag": "?"
    },
    "teamB": {
      "code": "GLR",
      "name": "Group L runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M084",
    "matchId": "M084",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-02T19:00:00+00:00",
    "predictionDeadlineAt": "2026-07-02T19:00:00+00:00",
    "dateTime": "2026-07-02T19:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "GHW",
      "name": "Group H winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GJR",
      "name": "Group J runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GHW",
      "name": "Group H winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GJR",
      "name": "Group J runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M085",
    "matchId": "M085",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-03T03:00:00+00:00",
    "predictionDeadlineAt": "2026-07-03T03:00:00+00:00",
    "dateTime": "2026-07-03T03:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "GBW",
      "name": "Group B winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GET",
      "name": "Group E/F/G/I/J third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GBW",
      "name": "Group B winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GET",
      "name": "Group E/F/G/I/J third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M086",
    "matchId": "M086",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-03T22:00:00+00:00",
    "predictionDeadlineAt": "2026-07-03T22:00:00+00:00",
    "dateTime": "2026-07-03T22:00:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "GJW",
      "name": "Group J winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GHR",
      "name": "Group H runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GJW",
      "name": "Group J winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GHR",
      "name": "Group H runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M087",
    "matchId": "M087",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-04T01:30:00+00:00",
    "predictionDeadlineAt": "2026-07-04T01:30:00+00:00",
    "dateTime": "2026-07-04T01:30:00+00:00",
    "stadium": "Arrowhead Stadium",
    "city": "Kansas City",
    "venue": "Arrowhead Stadium, Kansas City",
    "homeTeam": {
      "code": "GKW",
      "name": "Group K winners",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GDT",
      "name": "Group D/E/I/J/L third place",
      "flag": "?"
    },
    "teamA": {
      "code": "GKW",
      "name": "Group K winners",
      "flag": "?"
    },
    "teamB": {
      "code": "GDT",
      "name": "Group D/E/I/J/L third place",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M088",
    "matchId": "M088",
    "stage": "round32",
    "roundLabel": "Round of 32",
    "kickoffAt": "2026-07-03T18:00:00+00:00",
    "predictionDeadlineAt": "2026-07-03T18:00:00+00:00",
    "dateTime": "2026-07-03T18:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "GDR",
      "name": "Group D runners-up",
      "flag": "?"
    },
    "awayTeam": {
      "code": "GGR",
      "name": "Group G runners-up",
      "flag": "?"
    },
    "teamA": {
      "code": "GDR",
      "name": "Group D runners-up",
      "flag": "?"
    },
    "teamB": {
      "code": "GGR",
      "name": "Group G runners-up",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M089",
    "matchId": "M089",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-04T21:00:00+00:00",
    "predictionDeadlineAt": "2026-07-04T21:00:00+00:00",
    "dateTime": "2026-07-04T21:00:00+00:00",
    "stadium": "Lincoln Financial Field",
    "city": "Philadelphia",
    "venue": "Lincoln Financial Field, Philadelphia",
    "homeTeam": {
      "code": "W74",
      "name": "Winner Match 74",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W77",
      "name": "Winner Match 77",
      "flag": "?"
    },
    "teamA": {
      "code": "W74",
      "name": "Winner Match 74",
      "flag": "?"
    },
    "teamB": {
      "code": "W77",
      "name": "Winner Match 77",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M090",
    "matchId": "M090",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-04T17:00:00+00:00",
    "predictionDeadlineAt": "2026-07-04T17:00:00+00:00",
    "dateTime": "2026-07-04T17:00:00+00:00",
    "stadium": "NRG Stadium",
    "city": "Houston",
    "venue": "NRG Stadium, Houston",
    "homeTeam": {
      "code": "W73",
      "name": "Winner Match 73",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W75",
      "name": "Winner Match 75",
      "flag": "?"
    },
    "teamA": {
      "code": "W73",
      "name": "Winner Match 73",
      "flag": "?"
    },
    "teamB": {
      "code": "W75",
      "name": "Winner Match 75",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M091",
    "matchId": "M091",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-05T20:00:00+00:00",
    "predictionDeadlineAt": "2026-07-05T20:00:00+00:00",
    "dateTime": "2026-07-05T20:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "W76",
      "name": "Winner Match 76",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W78",
      "name": "Winner Match 78",
      "flag": "?"
    },
    "teamA": {
      "code": "W76",
      "name": "Winner Match 76",
      "flag": "?"
    },
    "teamB": {
      "code": "W78",
      "name": "Winner Match 78",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M092",
    "matchId": "M092",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-06T00:00:00+00:00",
    "predictionDeadlineAt": "2026-07-06T00:00:00+00:00",
    "dateTime": "2026-07-06T00:00:00+00:00",
    "stadium": "Estadio Azteca",
    "city": "Mexico City",
    "venue": "Estadio Azteca, Mexico City",
    "homeTeam": {
      "code": "W79",
      "name": "Winner Match 79",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W80",
      "name": "Winner Match 80",
      "flag": "?"
    },
    "teamA": {
      "code": "W79",
      "name": "Winner Match 79",
      "flag": "?"
    },
    "teamB": {
      "code": "W80",
      "name": "Winner Match 80",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M093",
    "matchId": "M093",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-06T19:00:00+00:00",
    "predictionDeadlineAt": "2026-07-06T19:00:00+00:00",
    "dateTime": "2026-07-06T19:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "W83",
      "name": "Winner Match 83",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W84",
      "name": "Winner Match 84",
      "flag": "?"
    },
    "teamA": {
      "code": "W83",
      "name": "Winner Match 83",
      "flag": "?"
    },
    "teamB": {
      "code": "W84",
      "name": "Winner Match 84",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M094",
    "matchId": "M094",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-07T00:00:00+00:00",
    "predictionDeadlineAt": "2026-07-07T00:00:00+00:00",
    "dateTime": "2026-07-07T00:00:00+00:00",
    "stadium": "Lumen Field",
    "city": "Seattle",
    "venue": "Lumen Field, Seattle",
    "homeTeam": {
      "code": "W81",
      "name": "Winner Match 81",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W82",
      "name": "Winner Match 82",
      "flag": "?"
    },
    "teamA": {
      "code": "W81",
      "name": "Winner Match 81",
      "flag": "?"
    },
    "teamB": {
      "code": "W82",
      "name": "Winner Match 82",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M095",
    "matchId": "M095",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-07T16:00:00+00:00",
    "predictionDeadlineAt": "2026-07-07T16:00:00+00:00",
    "dateTime": "2026-07-07T16:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "W86",
      "name": "Winner Match 86",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W88",
      "name": "Winner Match 88",
      "flag": "?"
    },
    "teamA": {
      "code": "W86",
      "name": "Winner Match 86",
      "flag": "?"
    },
    "teamB": {
      "code": "W88",
      "name": "Winner Match 88",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M096",
    "matchId": "M096",
    "stage": "round16",
    "roundLabel": "Round of 16",
    "kickoffAt": "2026-07-07T20:00:00+00:00",
    "predictionDeadlineAt": "2026-07-07T20:00:00+00:00",
    "dateTime": "2026-07-07T20:00:00+00:00",
    "stadium": "BC Place",
    "city": "Vancouver",
    "venue": "BC Place, Vancouver",
    "homeTeam": {
      "code": "W85",
      "name": "Winner Match 85",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W87",
      "name": "Winner Match 87",
      "flag": "?"
    },
    "teamA": {
      "code": "W85",
      "name": "Winner Match 85",
      "flag": "?"
    },
    "teamB": {
      "code": "W87",
      "name": "Winner Match 87",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M097",
    "matchId": "M097",
    "stage": "quarter",
    "roundLabel": "Quarter-final",
    "kickoffAt": "2026-07-09T20:00:00+00:00",
    "predictionDeadlineAt": "2026-07-09T20:00:00+00:00",
    "dateTime": "2026-07-09T20:00:00+00:00",
    "stadium": "Gillette Stadium",
    "city": "Boston",
    "venue": "Gillette Stadium, Boston",
    "homeTeam": {
      "code": "W89",
      "name": "Winner Match 89",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W90",
      "name": "Winner Match 90",
      "flag": "?"
    },
    "teamA": {
      "code": "W89",
      "name": "Winner Match 89",
      "flag": "?"
    },
    "teamB": {
      "code": "W90",
      "name": "Winner Match 90",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M098",
    "matchId": "M098",
    "stage": "quarter",
    "roundLabel": "Quarter-final",
    "kickoffAt": "2026-07-10T19:00:00+00:00",
    "predictionDeadlineAt": "2026-07-10T19:00:00+00:00",
    "dateTime": "2026-07-10T19:00:00+00:00",
    "stadium": "SoFi Stadium",
    "city": "Los Angeles",
    "venue": "SoFi Stadium, Los Angeles",
    "homeTeam": {
      "code": "W93",
      "name": "Winner Match 93",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W94",
      "name": "Winner Match 94",
      "flag": "?"
    },
    "teamA": {
      "code": "W93",
      "name": "Winner Match 93",
      "flag": "?"
    },
    "teamB": {
      "code": "W94",
      "name": "Winner Match 94",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M099",
    "matchId": "M099",
    "stage": "quarter",
    "roundLabel": "Quarter-final",
    "kickoffAt": "2026-07-11T21:00:00+00:00",
    "predictionDeadlineAt": "2026-07-11T21:00:00+00:00",
    "dateTime": "2026-07-11T21:00:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "W91",
      "name": "Winner Match 91",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W92",
      "name": "Winner Match 92",
      "flag": "?"
    },
    "teamA": {
      "code": "W91",
      "name": "Winner Match 91",
      "flag": "?"
    },
    "teamB": {
      "code": "W92",
      "name": "Winner Match 92",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M100",
    "matchId": "M100",
    "stage": "quarter",
    "roundLabel": "Quarter-final",
    "kickoffAt": "2026-07-12T01:00:00+00:00",
    "predictionDeadlineAt": "2026-07-12T01:00:00+00:00",
    "dateTime": "2026-07-12T01:00:00+00:00",
    "stadium": "Arrowhead Stadium",
    "city": "Kansas City",
    "venue": "Arrowhead Stadium, Kansas City",
    "homeTeam": {
      "code": "W95",
      "name": "Winner Match 95",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W96",
      "name": "Winner Match 96",
      "flag": "?"
    },
    "teamA": {
      "code": "W95",
      "name": "Winner Match 95",
      "flag": "?"
    },
    "teamB": {
      "code": "W96",
      "name": "Winner Match 96",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M101",
    "matchId": "M101",
    "stage": "semi",
    "roundLabel": "Semi-final",
    "kickoffAt": "2026-07-14T19:00:00+00:00",
    "predictionDeadlineAt": "2026-07-14T19:00:00+00:00",
    "dateTime": "2026-07-14T19:00:00+00:00",
    "stadium": "AT&T Stadium",
    "city": "Dallas",
    "venue": "AT&T Stadium, Dallas",
    "homeTeam": {
      "code": "W97",
      "name": "Winner Match 97",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W98",
      "name": "Winner Match 98",
      "flag": "?"
    },
    "teamA": {
      "code": "W97",
      "name": "Winner Match 97",
      "flag": "?"
    },
    "teamB": {
      "code": "W98",
      "name": "Winner Match 98",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M102",
    "matchId": "M102",
    "stage": "semi",
    "roundLabel": "Semi-final",
    "kickoffAt": "2026-07-15T19:00:00+00:00",
    "predictionDeadlineAt": "2026-07-15T19:00:00+00:00",
    "dateTime": "2026-07-15T19:00:00+00:00",
    "stadium": "Mercedes-Benz Stadium",
    "city": "Atlanta",
    "venue": "Mercedes-Benz Stadium, Atlanta",
    "homeTeam": {
      "code": "W99",
      "name": "Winner Match 99",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W100",
      "name": "Winner Match 100",
      "flag": "?"
    },
    "teamA": {
      "code": "W99",
      "name": "Winner Match 99",
      "flag": "?"
    },
    "teamB": {
      "code": "W100",
      "name": "Winner Match 100",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M103",
    "matchId": "M103",
    "stage": "thirdPlace",
    "roundLabel": "Third place",
    "kickoffAt": "2026-07-18T21:00:00+00:00",
    "predictionDeadlineAt": "2026-07-18T21:00:00+00:00",
    "dateTime": "2026-07-18T21:00:00+00:00",
    "stadium": "Hard Rock Stadium",
    "city": "Miami",
    "venue": "Hard Rock Stadium, Miami",
    "homeTeam": {
      "code": "L101",
      "name": "Loser Match 101",
      "flag": "?"
    },
    "awayTeam": {
      "code": "L102",
      "name": "Loser Match 102",
      "flag": "?"
    },
    "teamA": {
      "code": "L101",
      "name": "Loser Match 101",
      "flag": "?"
    },
    "teamB": {
      "code": "L102",
      "name": "Loser Match 102",
      "flag": "?"
    },
    "status": "upcoming"
  },
  {
    "id": "M104",
    "matchId": "M104",
    "stage": "final",
    "roundLabel": "Final",
    "kickoffAt": "2026-07-19T19:00:00+00:00",
    "predictionDeadlineAt": "2026-07-19T19:00:00+00:00",
    "dateTime": "2026-07-19T19:00:00+00:00",
    "stadium": "MetLife Stadium",
    "city": "New York / New Jersey",
    "venue": "MetLife Stadium, New York / New Jersey",
    "homeTeam": {
      "code": "W101",
      "name": "Winner Match 101",
      "flag": "?"
    },
    "awayTeam": {
      "code": "W102",
      "name": "Winner Match 102",
      "flag": "?"
    },
    "teamA": {
      "code": "W101",
      "name": "Winner Match 101",
      "flag": "?"
    },
    "teamB": {
      "code": "W102",
      "name": "Winner Match 102",
      "flag": "?"
    },
    "status": "upcoming"
  }
];

export const TEAM_INTELLIGENCE: Record<string, TeamIntelligence> = {
  "Algeria": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Argentina": {
    "fifaRanking": 1,
    "lastFive": [
      "Argentina 4-1 Brazil",
      "Argentina 1-0 Uruguay",
      "Argentina 6-0 Bolivia",
      "Argentina 1-1 Venezuela",
      "Argentina 3-0 Chile"
    ],
    "goalsFor": 15,
    "goalsAgainst": 2
  },
  "Australia": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Austria": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Belgium": {
    "fifaRanking": 8,
    "lastFive": [
      "Belgium 3-0 Ukraine",
      "Belgium 1-0 Israel",
      "Belgium 2-2 Italy",
      "Belgium 1-2 France",
      "Belgium 2-0 Romania"
    ],
    "goalsFor": 9,
    "goalsAgainst": 4
  },
  "Bosnia and Herzegovina": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Brazil": {
    "fifaRanking": 5,
    "lastFive": [
      "Brazil 2-1 Colombia",
      "Brazil 1-0 Ecuador",
      "Brazil 1-1 Uruguay",
      "Brazil 4-0 Peru",
      "Brazil 2-1 Chile"
    ],
    "goalsFor": 10,
    "goalsAgainst": 3
  },
  "Canada": {
    "fifaRanking": 30,
    "lastFive": [
      "Canada 2-1 Romania",
      "Canada 0-0 United States",
      "Canada 2-0 Suriname",
      "Canada 1-1 Mexico",
      "Canada 4-1 Honduras"
    ],
    "goalsFor": 9,
    "goalsAgainst": 3
  },
  "Cape Verde": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Colombia": {
    "fifaRanking": 15,
    "lastFive": [
      "Colombia 1-2 Brazil",
      "Colombia 3-2 Argentina",
      "Colombia 0-1 Ecuador",
      "Colombia 2-3 Uruguay",
      "Colombia 4-0 Chile"
    ],
    "goalsFor": 10,
    "goalsAgainst": 8
  },
  "Croatia": {
    "fifaRanking": 10,
    "lastFive": [
      "Croatia 2-0 France",
      "Croatia 2-1 Scotland",
      "Croatia 3-3 Poland",
      "Croatia 1-0 Portugal",
      "Croatia 2-1 Italy"
    ],
    "goalsFor": 10,
    "goalsAgainst": 5
  },
  "Cura?ao": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Czech Republic": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "DR Congo": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Ecuador": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Egypt": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "England": {
    "fifaRanking": 4,
    "lastFive": [
      "England 3-0 Latvia",
      "England 2-0 Albania",
      "England 5-0 Republic of Ireland",
      "England 3-0 Greece",
      "England 2-1 Finland"
    ],
    "goalsFor": 15,
    "goalsAgainst": 1
  },
  "France": {
    "fifaRanking": 2,
    "lastFive": [
      "France 2-0 Germany",
      "France 3-1 Croatia",
      "France 1-0 Belgium",
      "France 0-0 Netherlands",
      "France 4-1 Israel"
    ],
    "goalsFor": 10,
    "goalsAgainst": 2
  },
  "Germany": {
    "fifaRanking": 9,
    "lastFive": [
      "Germany 0-2 France",
      "Germany 3-3 Italy",
      "Germany 7-0 Bosnia and Herzegovina",
      "Germany 1-0 Netherlands",
      "Germany 2-1 Denmark"
    ],
    "goalsFor": 13,
    "goalsAgainst": 6
  },
  "Ghana": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group A runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group A winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group A/B/C/D/F third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group A/E/H/I/J third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group B runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group B winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group B/E/F/I/J third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group C runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group C winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group C/D/F/G/H third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group C/E/F/H/I third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group D runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group D winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group D/E/I/J/L third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group E runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group E winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group E/F/G/I/J third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group E/H/I/J/K third place": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group F runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group F winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group G runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group G winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group H runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group H winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group I runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group I winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group J runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group J winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group K runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group K winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group L runners-up": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Group L winners": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Haiti": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Iran": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Iraq": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Ivory Coast": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Japan": {
    "fifaRanking": 18,
    "lastFive": [
      "Japan 1-0 Iceland",
      "Japan 1-0 Saudi Arabia",
      "Japan 2-0 Bahrain",
      "Japan 4-0 Indonesia",
      "Japan 1-1 Australia"
    ],
    "goalsFor": 9,
    "goalsAgainst": 1
  },
  "Jordan": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Mexico": {
    "fifaRanking": 13,
    "lastFive": [
      "Mexico 1-0 Australia",
      "Mexico 2-0 Ghana",
      "Mexico 1-1 Wales",
      "Mexico 3-2 Colombia",
      "Mexico 0-0 Ecuador"
    ],
    "goalsFor": 7,
    "goalsAgainst": 3
  },
  "Morocco": {
    "fifaRanking": 12,
    "lastFive": [
      "Morocco 2-0 Tanzania",
      "Morocco 5-0 Central African Republic",
      "Morocco 4-1 Gabon",
      "Morocco 1-0 Lesotho",
      "Morocco 2-1 Zambia"
    ],
    "goalsFor": 14,
    "goalsAgainst": 2
  },
  "Netherlands": {
    "fifaRanking": 7,
    "lastFive": [
      "Netherlands 3-3 Spain",
      "Netherlands 4-0 Hungary",
      "Netherlands 1-1 Germany",
      "Netherlands 5-2 Bosnia and Herzegovina",
      "Netherlands 2-1 Turkey"
    ],
    "goalsFor": 15,
    "goalsAgainst": 7
  },
  "New Zealand": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Norway": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Panama": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Paraguay": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Portugal": {
    "fifaRanking": 6,
    "lastFive": [
      "Portugal 5-2 Denmark",
      "Portugal 1-0 Scotland",
      "Portugal 3-1 Poland",
      "Portugal 2-1 Croatia",
      "Portugal 0-0 France"
    ],
    "goalsFor": 11,
    "goalsAgainst": 4
  },
  "Qatar": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Saudi Arabia": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Scotland": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Senegal": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "South Africa": {
    "fifaRanking": 56,
    "lastFive": [
      "South Africa 1-1 Nigeria",
      "South Africa 2-0 Benin",
      "South Africa 3-1 Zimbabwe",
      "South Africa 0-0 Lesotho",
      "South Africa 2-1 Congo"
    ],
    "goalsFor": 8,
    "goalsAgainst": 3
  },
  "South Korea": {
    "fifaRanking": 23,
    "lastFive": [
      "South Korea 5-0 Trinidad and Tobago",
      "South Korea 2-0 Kuwait",
      "South Korea 1-1 Jordan",
      "South Korea 3-1 Oman",
      "South Korea 2-0 Iraq"
    ],
    "goalsFor": 13,
    "goalsAgainst": 2
  },
  "Spain": {
    "fifaRanking": 3,
    "lastFive": [
      "Spain 3-3 Netherlands",
      "Spain 2-1 Switzerland",
      "Spain 3-0 Serbia",
      "Spain 1-0 Denmark",
      "Spain 4-1 Georgia"
    ],
    "goalsFor": 13,
    "goalsAgainst": 5
  },
  "Sweden": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Switzerland": {
    "fifaRanking": 19,
    "lastFive": [
      "Switzerland 4-1 Jordan",
      "Switzerland 3-1 Northern Ireland",
      "Switzerland 1-1 Spain",
      "Switzerland 2-2 Serbia",
      "Switzerland 1-0 Denmark"
    ],
    "goalsFor": 11,
    "goalsAgainst": 5
  },
  "Tunisia": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "Turkey": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  },
  "United States": {
    "fifaRanking": 16,
    "lastFive": [
      "United States 0-0 Canada",
      "United States 2-1 Turkey",
      "United States 3-0 Costa Rica",
      "United States 1-1 Panama",
      "United States 2-0 Jamaica"
    ],
    "goalsFor": 8,
    "goalsAgainst": 2
  },
  "Uruguay": {
    "fifaRanking": 14,
    "lastFive": [
      "Uruguay 0-1 Argentina",
      "Uruguay 1-1 Brazil",
      "Uruguay 0-0 Ecuador",
      "Uruguay 3-2 Colombia",
      "Uruguay 0-0 Paraguay"
    ],
    "goalsFor": 4,
    "goalsAgainst": 4
  },
  "Uzbekistan": {
    "fifaRanking": null,
    "lastFive": [],
    "goalsFor": null,
    "goalsAgainst": null
  }
};

export const getTeamIntelligence = (teamName: string): TeamIntelligence => TEAM_INTELLIGENCE[teamName] || {
  fifaRanking: null,
  lastFive: [],
  goalsFor: null,
  goalsAgainst: null,
};

export const getHeadToHeadSummary = (homeTeam: string, awayTeam: string): string => {
  if (/^(Winner|Loser|TBD)/.test(homeTeam) || /^(Winner|Loser|TBD)/.test(awayTeam)) {
    return '???? ??????? ????? ??? ?????? ?????? ???????.';
  }

  const key = [homeTeam, awayTeam].sort().join('::');
  const headToHead: Record<string, string> = {
    ['Argentina::Chile']: '???? ????-??????? ???? ?? ???????? ??????? ?????.',
    ['Brazil::Morocco']: '??? ?????? ?????? ????? ????????; ?????? ????? ????? ???? ??????.',
    ['Croatia::England']: '????? ??????? ???? ???? ?? ????? ??? ????? ?????? ??????.',
    ['France::Norway']: '??? ????? ?? ????? ??? ????? ?? ????? ?????? ??????.',
    ['Germany::Ivory Coast']: '??? ?????? ??????; ????? ?????? ????? ??????? ?????.',
    ['Mexico::South Africa']: '???? ????? ?? ????? ?????? ??????? ???????.',
    ['Portugal::Uzbekistan']: '??? ?????? ???????? ???, ?? ???? ????? ???? ??????.',
    ['Spain::Uruguay']: '???? ??? ?????? ?? ??????? ????? ????: ????? ????? ??? ?????? ????.',
  };

  return headToHead[key] || '??? ???? ???-???? ????? ??? ??????; ???? ???? ?????, ???? ?????? ????.';
};
