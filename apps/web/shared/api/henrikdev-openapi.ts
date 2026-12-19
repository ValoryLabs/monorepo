/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

/** Website locale. Inputs are case-insensitive. */
export enum ValorantWebsiteLocale {
  EnUs = "en-us",
  EnGb = "en-gb",
  DeDe = "de-de",
  EsEs = "es-es",
  FrFr = "fr-fr",
  ItIt = "it-it",
  RuRu = "ru-ru",
  TrTr = "tr-tr",
  EsMx = "es-mx",
  JaJp = "ja-jp",
  KoKr = "ko-kr",
  PtBr = "pt-br",
  PlPl = "pl-pl",
  ViVn = "vi-vn",
}

/** Website category filter. Values are case-sensitive. */
export enum ValorantWebsiteCategory {
  GameUpdates = "game_updates",
  Dev = "dev",
  Esports = "esports",
  Announcements = "announcements",
  PatchNotes = "patch_notes",
  Community = "community",
}

/** Store response version. Values are case-sensitive. */
export enum ValorantStoreVersion {
  V1 = "v1",
  V2 = "v2",
}

/** Public Valorant platform. Inputs are case-insensitive; individual console brands are not accepted. */
export enum ValorantPlatform {
  Pc = "pc",
  Console = "console",
}

/** Content locale. Inputs are case-insensitive; omitted locale defaults to en-US. */
export enum ValorantContentLocale {
  ArAE = "ar-AE",
  DeDE = "de-DE",
  EnGB = "en-GB",
  EnUS = "en-US",
  EsES = "es-ES",
  EsMX = "es-MX",
  FrFR = "fr-FR",
  IdID = "id-ID",
  ItIT = "it-IT",
  JaJP = "ja-JP",
  KoKR = "ko-KR",
  PlPL = "pl-PL",
  PtBR = "pt-BR",
  RuRU = "ru-RU",
  ThTH = "th-TH",
  TrTR = "tr-TR",
  ViVN = "vi-VN",
  ZhCN = "zh-CN",
  ZhTW = "zh-TW",
}

/** Valorant affinity. Inputs are case-insensitive. */
export enum ValorantAffinity {
  Na = "na",
  Eu = "eu",
  Ap = "ap",
  Kr = "kr",
  Br = "br",
  Latam = "latam",
}

/** Raw Riot resource. Values are case-sensitive. */
export enum RawV1ResourceType {
  Matchdetails = "matchdetails",
  Matchhistory = "matchhistory",
  Mmr = "mmr",
  Competitiveupdates = "competitiveupdates",
}

export enum PremiumWebhookMmrHistoryVersion {
  V1 = "v1",
  V2 = "v2",
}

export enum PremiumWebhookMatchVersion {
  V2 = "v2",
  V4 = "v4",
}

export enum PremiumWebhookEvent {
  MATCH = "MATCH",
  MMR = "MMR",
}

/** Legacy match classification, not the accepted match-history mode query values. Match-history filters use strings resolved against the current upstream queue catalog. */
export enum MatchMode {
  Competitive = "Competitive",
  Unrated = "Unrated",
  Custom = "Custom",
  Practice = "Practice",
  Unknown = "Unknown",
}

/** VLR esports region filter. Values are case-sensitive; omission selects all regions. */
export enum EsportsV2Region {
  NorthAmerica = "north_america",
  Europe = "europe",
  Brazil = "brazil",
  AsiaPacific = "asia_pacific",
  Korea = "korea",
  Japan = "japan",
  LatinAmerica = "latin_america",
  Oceania = "oceania",
  Mena = "mena",
  Gc = "gc",
  Collegiate = "collegiate",
}

/** VLR player agent-statistics timespan. Values are case-sensitive; omission selects 90d. */
export enum EsportsV2PlayerTimespan {
  Value30D = "30d",
  Value60D = "60d",
  Value90D = "90d",
  All = "all",
}

/** VLR event type. Values are case-sensitive; omission selects upcoming events. */
export enum EsportsV2EventType {
  Completed = "completed",
  Upcoming = "upcoming",
}

export enum EsportsV2EventStatus {
  Completed = "completed",
  Ongoing = "ongoing",
  Upcoming = "upcoming",
  Unknown = "unknown",
}

/**
 * Known Goldstar IDs documented at https://valdocs.prometheuz.me/endpoint/goldstars.
 * New IDs remain available via `GoldstarDefinition::id` even if not listed here.
 */
export enum AccoladeKind {
  Kills = "kills",
  FirstBlood = "first_blood",
  DamagePerRound = "damage_per_round",
  Clutches = "clutches",
  Aces = "aces",
  Trades = "trades",
  HeadshotPercentage = "headshot_percentage",
  Distinction = "distinction",
  Assists = "assists",
  TopFrag = "top_frag",
  Plants = "plants",
  Mvp = "mvp",
}

export interface APIError {
  /**
   * @format int32
   * @min 0
   */
  code: number;
  details?: any;
  message: string;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface AccoladesV1Account {
  name: string;
  puuid: string;
  tag: string;
}

export interface AccoladesV1Data {
  account: AccoladesV1Account;
  matches: AccoladesV1Match[];
  summary?: null | AccoladesV1Summary;
}

export interface AccoladesV1Match {
  match_id?: string | null;
  players: AccoladesV1Player[];
  started_at?: string | null;
}

export interface AccoladesV1MatchMetric {
  id: string;
  is_act_record: boolean;
  type?: null | AccoladeKind;
  /** @format double */
  value: number;
}

export interface AccoladesV1Player {
  accolades: AccoladesV1MatchMetric[];
  puuid: string;
}

export interface AccoladesV1Response {
  data: AccoladesV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface AccoladesV1Season {
  accolades: AccoladesV1SummaryMetric[];
  season: AccoladesV1SeasonId;
}

export interface AccoladesV1SeasonId {
  id: string;
  short?: string | null;
}

export interface AccoladesV1Summary {
  all_time: AccoladesV1SummaryMetric[];
  seasons: AccoladesV1Season[];
}

export interface AccoladesV1SummaryMetric {
  /** @format double */
  best_value: number;
  /**
   * @format int32
   * @min 0
   */
  count: number;
  id: string;
  type?: null | AccoladeKind;
}

export interface AccountV1Data {
  /** @format int32 */
  account_level: number;
  card: AccountV1DataCard;
  last_update: string;
  /** @format int64 */
  last_update_raw: number;
  name: string;
  puuid: string;
  region: string;
  tag: string;
}

export interface AccountV1DataCard {
  id: string;
  large: string;
  small: string;
  wide: string;
}

export interface AccountV1Response {
  data: AccountV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface AccountV2Data {
  /** @format int32 */
  account_level: number;
  card: string;
  name: string;
  platforms: string[];
  puuid: string;
  region: string;
  tag: string;
  title: string;
  updated_at: string;
}

export interface AccountV2Response {
  data: AccountV2Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface AgentIdNameCombo {
  id: string;
  name: string;
}

export interface AgentMasteryV1Account {
  name: string;
  puuid: string;
  tag: string;
}

export interface AgentMasteryV1Agent {
  agent: AgentMasteryV1Reference;
  customization: AgentMasteryV1Customization;
  flourish: AgentMasteryV1Flourish;
  modules?: any[] | null;
  tracks: AgentMasteryV1Track[];
}

export interface AgentMasteryV1Customization {
  background?: null | AgentMasteryV1Reference;
  border?: null | AgentMasteryV1Reference;
  clip?: null | AgentMasteryV1Reference;
  hype?: null | AgentMasteryV1Reference;
}

export interface AgentMasteryV1Data {
  account: AgentMasteryV1Account;
  agents: AgentMasteryV1Agent[];
}

export interface AgentMasteryV1DetailData {
  account: AgentMasteryV1Account;
  mastery: AgentMasteryV1Agent;
}

export interface AgentMasteryV1DetailResponse {
  data: AgentMasteryV1DetailData;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface AgentMasteryV1Flourish {
  /**
   * @format int32
   * @min 0
   */
  long_level?: number | null;
  /**
   * @format int32
   * @min 0
   */
  short_level?: number | null;
}

export interface AgentMasteryV1Module {
  id?: string | null;
  name?: string | null;
  stat: AgentMasteryV1Reference;
  /** @format double */
  value: number;
}

export interface AgentMasteryV1Reference {
  id: string;
  name?: string | null;
}

export interface AgentMasteryV1Response {
  data: AgentMasteryV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface AgentMasteryV1Track {
  id: string;
  /**
   * @format int32
   * @min 0
   */
  level?: number | null;
  name?: string | null;
}

/** BSON Extended JSON datetime; milliseconds since the Unix epoch are encoded as a string. */
export interface BsonDateTimeResponse {
  $date: BsonMillisecondsResponse;
}

export interface BsonMillisecondsResponse {
  $numberLong: string;
}

export interface BsonObjectIdResponse {
  /** @pattern ^[0-9a-f]{24}$ */
  $oid: string;
}

export interface Bundle {
  CurrencyID: string;
  DataAssetID: string;
  /**
   * @format int32
   * @min 0
   */
  DurationRemainingInSeconds: number;
  ID: string;
  Items: BundleItem[];
  /** @format float */
  TotalDiscountPercent: number;
  WholesaleOnly: boolean;
}

export interface BundleItem {
  /** @format int32 */
  BasePrice: number;
  CurrencyID: string;
  /** @format float */
  DiscountPercent: number;
  /** @format float */
  DiscountedPrice: number;
  IsPromoItem: boolean;
  Item: Item;
}

export interface ContentItem {
  assetName: string;
  id?: string | null;
  localizedNames?: object | null;
  name: string;
}

export interface ContentV1 {
  acts: ContentItem[];
  ceremonies: ContentItem[];
  characters: ContentItem[];
  charmLevels: ContentItem[];
  charms: ContentItem[];
  chromas: ContentItem[];
  equips: ContentItem[];
  gameModes: ContentItem[];
  maps: ContentItem[];
  playerCards: ContentItem[];
  playerTitles: ContentItem[];
  skinLevels: ContentItem[];
  skins: ContentItem[];
  sprayLevels: ContentItem[];
  sprays: ContentItem[];
  version: string;
}

export interface ContentV1Response {
  data: ContentV1;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV1Data {
  date: string;
  league: EsportsV1DataLeague;
  match: EsportsV1DataMatch;
  state: string;
  tournament: EsportsV1DataTournament;
  type: string;
  vod?: string | null;
}

export interface EsportsV1DataLeague {
  icon: string;
  identifier: string;
  name: string;
  region: string;
}

export interface EsportsV1DataMatch {
  game_type: EsportsV1DataMatchGameType;
  id?: string | null;
  teams: EsportsV1DataMatchTeams[];
}

export interface EsportsV1DataMatchGameType {
  /** @format int32 */
  count?: number | null;
  type?: string | null;
}

export interface EsportsV1DataMatchTeams {
  code: string;
  /** @format int32 */
  game_wins: number;
  has_won: boolean;
  icon: string;
  name: string;
  record: EsportsV1DataMatchTeamsRecord;
}

export interface EsportsV1DataMatchTeamsRecord {
  /** @format int32 */
  losses: number;
  /** @format int32 */
  wins: number;
}

export interface EsportsV1DataTournament {
  name: string;
  season: string;
}

export interface EsportsV1Response {
  data: EsportsV1Data[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2AgentPerformanceStats {
  /** @format float */
  acs: number;
  /** @format float */
  adr: number;
  /** @format float */
  apr: number;
  /**
   * @format int32
   * @min 0
   */
  assists: number;
  /**
   * @format int32
   * @min 0
   */
  deaths: number;
  /** @format float */
  fdpr: number;
  /**
   * @format int32
   * @min 0
   */
  first_deaths: number;
  /**
   * @format int32
   * @min 0
   */
  first_kills: number;
  /** @format float */
  fkpr: number;
  /** @format float */
  kast: number;
  /** @format float */
  kd: number;
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /** @format float */
  kpr: number;
  /** @format float */
  rating: number;
}

export interface EsportsV2AgentUsage {
  /**
   * @format int32
   * @min 0
   */
  count: number;
  /** @format float */
  percentage: number;
  /**
   * @format int32
   * @min 0
   */
  rounds: number;
}

export interface EsportsV2Country {
  code: string;
  name: string;
}

export interface EsportsV2Date {
  end?: string | null;
  start?: string | null;
}

export interface EsportsV2Event {
  dates: EsportsV2Date;
  icon: string;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  price: string;
  region: string;
  slug: string;
  status: EsportsV2EventStatus;
  title: string;
}

export interface EsportsV2EventDetail {
  date?: string | null;
  event: string;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  series: string;
  slug: string;
  tags: string[];
  teams: EsportsV2MatchTeam[];
}

export interface EsportsV2EventPlacement {
  event: EsportsV2PlacementEvent;
  placements: EsportsV2PlacementEntry[];
  year: string;
}

export interface EsportsV2EventResponse {
  data: EsportsV2EventDetail[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2EventsQuery {
  /**
   * @format int32
   * @min 0
   * @default 1
   */
  page?: number | null;
  region?: null | EsportsV2Region;
  /** @default "upcoming" */
  type?: null | EsportsV2EventType;
}

export interface EsportsV2EventsResponse {
  data: EsportsV2Event[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2HeadToHeadEvent {
  icon: string;
  name: string;
  series: string;
}

export interface EsportsV2HeadToHeadMatch {
  date: string;
  event: EsportsV2HeadToHeadEvent;
  match: EsportsV2IdSlug;
  score: EsportsV2HeadToHeadScore;
}

export interface EsportsV2HeadToHeadScore {
  /**
   * @format int32
   * @min 0
   */
  team_1: number;
  /**
   * @format int32
   * @min 0
   */
  team_2: number;
  /**
   * @format int32
   * @min 0
   */
  winner_team: number;
}

export interface EsportsV2IdSlug {
  /**
   * @format int32
   * @min 0
   */
  id: number;
  slug: string;
}

export interface EsportsV2KillMatrixEntry {
  /**
   * @format int32
   * @min 0
   */
  deaths: number;
  /**
   * @format int32
   * @min 0
   */
  killer: number;
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /**
   * @format int32
   * @min 0
   */
  victim: number;
}

export interface EsportsV2Match {
  economy?: null | EsportsV2MatchEconomy;
  games: EsportsV2MatchGame[];
  head_to_head: EsportsV2HeadToHeadMatch[];
  metadata: EsportsV2MatchHeader;
  past_matches: EsportsV2TeamPastMatches[];
  performance?: null | EsportsV2MatchPerformance;
  streams: EsportsV2MatchStream[];
  teams: EsportsV2MatchHeaderTeam[];
  vods: EsportsV2MatchStream[];
}

export interface EsportsV2MatchEconomy {
  teams: EsportsV2TeamEconomy[];
}

export interface EsportsV2MatchEvent {
  icon: string;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  series: string;
  slug: string;
  title: string;
}

export interface EsportsV2MatchGame {
  /**
   * @format int32
   * @min 0
   */
  duration_in_s?: number | null;
  map: string;
  /**
   * @format int32
   * @min 0
   */
  picked_by?: number | null;
  rounds: EsportsV2MatchGameRound[];
  teams: EsportsV2MatchGameTeam[];
}

export interface EsportsV2MatchGamePlayer {
  agent: string;
  player: EsportsV2MatchPlayer;
  stats: EsportsV2MatchGamePlayerStats;
}

export interface EsportsV2MatchGamePlayerStats {
  /**
   * @format int32
   * @min 0
   */
  acs?: number | null;
  /** @format float */
  adr?: number | null;
  /**
   * @format int32
   * @min 0
   */
  assists?: number | null;
  /**
   * @format int32
   * @min 0
   */
  deaths?: number | null;
  /**
   * @format int32
   * @min 0
   */
  first_deaths?: number | null;
  /**
   * @format int32
   * @min 0
   */
  first_kills?: number | null;
  /** @format int32 */
  fk_diff?: number | null;
  /** @format float */
  hs_pct?: number | null;
  /** @format float */
  kast?: number | null;
  /** @format int32 */
  kd_diff?: number | null;
  /**
   * @format int32
   * @min 0
   */
  kills?: number | null;
  /** @format float */
  rating?: number | null;
}

export interface EsportsV2MatchGameRound {
  /**
   * @format int32
   * @min 0
   */
  round: number;
  winning_site: string;
  /**
   * @format int32
   * @min 0
   */
  winning_team: number;
}

export interface EsportsV2MatchGameTeam {
  is_winner: boolean;
  name: string;
  players: EsportsV2MatchGamePlayer[];
  /**
   * @format int32
   * @min 0
   */
  score?: number | null;
  /**
   * @format int32
   * @min 0
   */
  score_ct?: number | null;
  /**
   * @format int32
   * @min 0
   */
  score_t?: number | null;
}

export interface EsportsV2MatchHeader {
  date: string;
  event: EsportsV2MatchEvent;
  format: string;
  note: string;
  patch: string;
  status: string;
}

export interface EsportsV2MatchHeaderTeam {
  icon: string;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  name: string;
  /**
   * @format int32
   * @min 0
   */
  score?: number | null;
  slug: string;
  url: string;
}

export interface EsportsV2MatchLeague {
  icon: string;
  name: string;
  series: string;
}

export interface EsportsV2MatchPerformance {
  kill_matrix: EsportsV2KillMatrixEntry[];
  player_performances: EsportsV2PlayerPerformance[];
}

export interface EsportsV2MatchPlayer {
  /**
   * @format int32
   * @min 0
   */
  id: number;
  name: string;
  nation: string;
  slug: string;
}

export interface EsportsV2MatchStream {
  link: string;
  name: string;
}

export interface EsportsV2MatchTeam {
  is_winner: boolean;
  name: string;
  /**
   * @format int32
   * @min 0
   */
  score?: number | null;
}

export interface EsportsV2MatchesResponse {
  data: EsportsV2Match;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2PastMatch {
  date: string;
  is_win: boolean;
  match: EsportsV2IdSlug;
  opponent: EsportsV2PastMatchOpponent;
  score: EsportsV2PastMatchScore;
}

export interface EsportsV2PastMatchOpponent {
  logo: string;
  name: string;
}

export interface EsportsV2PastMatchScore {
  /**
   * @format int32
   * @min 0
   */
  against: number;
  /**
   * @format int32
   * @min 0
   */
  for: number;
}

export interface EsportsV2PlacementEntry {
  placement: string;
  prize?: string | null;
  stage: string;
  team?: string | null;
}

export interface EsportsV2PlacementEvent {
  /**
   * @format int32
   * @min 0
   */
  id: number;
  name: string;
  slug: string;
}

export interface EsportsV2Player {
  agent_stats: EsportsV2PlayerAgentStats[];
  avatar?: string | null;
  country?: null | EsportsV2Country;
  current_teams: EsportsV2PlayerTeam[];
  event_placements: EsportsV2EventPlacement[];
  /**
   * @format int32
   * @min 0
   */
  id: number;
  name: string;
  past_teams: EsportsV2PlayerTeam[];
  real_name?: string | null;
  socials: EsportsV2Social[];
  total_winnings?: string | null;
}

export interface EsportsV2PlayerAgentStats {
  agent: string;
  stats: EsportsV2AgentPerformanceStats;
  usage: EsportsV2AgentUsage;
}

export interface EsportsV2PlayerMatch {
  date?: string | null;
  league: EsportsV2MatchLeague;
  match: EsportsV2IdSlug;
  teams: EsportsV2PlayerMatchTeam[];
  vods: string[];
}

export interface EsportsV2PlayerMatchTeam {
  icon: string;
  name: string;
  /**
   * @format int32
   * @min 0
   */
  score?: number | null;
  tag: string;
}

export interface EsportsV2PlayerMatchesResponse {
  data: EsportsV2PlayerMatch[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2PlayerPerformance {
  clutches: EsportsV2PlayerPerformanceClutches;
  /**
   * @format int32
   * @min 0
   */
  defuses: number;
  /**
   * @format int32
   * @min 0
   */
  econ_rating: number;
  multi_kills: EsportsV2PlayerPerformanceMultiKills;
  /**
   * @format int32
   * @min 0
   */
  plants: number;
  player: EsportsV2PlayerPerformancePlayer;
}

export interface EsportsV2PlayerPerformanceClutches {
  /**
   * @format int32
   * @min 0
   */
  "1v1": number;
  /**
   * @format int32
   * @min 0
   */
  "1v2": number;
  /**
   * @format int32
   * @min 0
   */
  "1v3": number;
  /**
   * @format int32
   * @min 0
   */
  "1v4": number;
  /**
   * @format int32
   * @min 0
   */
  "1v5": number;
}

export interface EsportsV2PlayerPerformanceMultiKills {
  /**
   * @format int32
   * @min 0
   */
  "2k": number;
  /**
   * @format int32
   * @min 0
   */
  "3k": number;
  /**
   * @format int32
   * @min 0
   */
  "4k": number;
  /**
   * @format int32
   * @min 0
   */
  "5k": number;
}

export interface EsportsV2PlayerPerformancePlayer {
  /**
   * @format int32
   * @min 0
   */
  id: number;
  name: string;
}

export interface EsportsV2PlayerResponse {
  data: EsportsV2Player;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2PlayerTeam {
  /**
   * @format int32
   * @min 0
   */
  id: number;
  logo: string;
  name: string;
}

export interface EsportsV2Social {
  platform: string;
  url: string;
}

export interface EsportsV2Team {
  country?: null | EsportsV2Country;
  event_placements: EsportsV2EventPlacement[];
  /**
   * @format int32
   * @min 0
   */
  id: number;
  logo?: string | null;
  name: string;
  roster: EsportsV2TeamRosterMember[];
  socials: EsportsV2Social[];
  tag?: string | null;
  total_winnings?: string | null;
}

export interface EsportsV2TeamEconomy {
  eco: EsportsV2TeamEconomyRoundWon;
  full_buy: EsportsV2TeamEconomyRoundWon;
  /**
   * @format int32
   * @min 0
   */
  pistol_won: number;
  semi_eco: EsportsV2TeamEconomyRoundWon;
  team_name: string;
}

export interface EsportsV2TeamEconomyRoundWon {
  /**
   * @format int32
   * @min 0
   */
  rounds: number;
  /**
   * @format int32
   * @min 0
   */
  won: number;
}

export interface EsportsV2TeamMatch {
  date?: string | null;
  league: EsportsV2MatchLeague;
  match: EsportsV2IdSlug;
  teams: EsportsV2TeamMatchTeam[];
  vods: string[];
}

export interface EsportsV2TeamMatchListResponse {
  data: EsportsV2TeamMatch[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2TeamMatchTeam {
  logo: string;
  name: string;
  /**
   * @format int32
   * @min 0
   */
  score?: number | null;
  tag: string;
}

export interface EsportsV2TeamPastMatches {
  matches: EsportsV2PastMatch[];
  /**
   * @format int32
   * @min 0
   */
  team: number;
}

export interface EsportsV2TeamResponse {
  data: EsportsV2Team;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2TeamRosterMember {
  alias: string;
  avatar?: string | null;
  country_code?: string | null;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  is_captain: boolean;
  real_name?: string | null;
  role: string;
}

export interface EsportsV2TeamTransaction {
  action: string;
  date?: string | null;
  player: EsportsV2TransactionPlayer;
  position: string;
  reference_url?: string | null;
}

export interface EsportsV2TeamTransactionsResponse {
  data: EsportsV2TeamTransaction[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface EsportsV2TransactionPlayer {
  alias: string;
  country_code?: string | null;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  real_name?: string | null;
  slug: string;
}

export interface FeaturedBundle {
  Bundle: Bundle;
  /**
   * @format int32
   * @min 0
   */
  BundleRemainingDurationInSeconds: number;
  Bundles: Bundle[];
}

export interface Item {
  /**
   * @format int32
   * @min 0
   */
  Amount: number;
  ItemID: string;
  ItemTypeID: string;
}

export interface LeaderboardPVPPlayer {
  IsAnonymized: boolean;
  IsBanned: boolean;
  PlayerCardID: string;
  TitleID: string;
  /**
   * @format int32
   * @min 0
   */
  competitiveTier: number;
  gameName: string;
  /**
   * @format int32
   * @min 0
   */
  leaderboardRank: number;
  /**
   * @format int32
   * @min 0
   */
  numberOfWins: number;
  puuid?: string | null;
  /**
   * @format int32
   * @min 0
   */
  rankedRating: number;
  tagLine: string;
}

export interface LeaderboardV1Response {
  data: LeaderboardPVPPlayer[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface LeaderboardV2Response {
  /** @format int32 */
  immortal_1_threshold: number;
  /** @format int32 */
  immortal_2_threshold: number;
  /** @format int32 */
  immortal_3_threshold: number;
  /** @format int64 */
  last_update: number;
  /** @format int64 */
  next_update: number;
  players: LeaderboardPVPPlayer[];
  /** @format int32 */
  radiant_threshold: number;
  /** @format int32 */
  total_players: number;
}

export interface LeaderboardV3Data {
  players: LeaderboardV3DataPlayer[];
  thresholds: LeaderboardV3DataThreshold[];
  updated_at: string;
}

export interface LeaderboardV3DataPlayer {
  card: string;
  is_anonymized: boolean;
  is_banned: boolean;
  /** @format int32 */
  leaderboard_rank: number;
  name: string;
  puuid?: string | null;
  /** @format int32 */
  rr: number;
  tag: string;
  /** @format int32 */
  tier: number;
  title: string;
  updated_at: string;
  /** @format int32 */
  wins: number;
}

export interface LeaderboardV3DataThreshold {
  /** @format int32 */
  start_index: number;
  /** @format int32 */
  threshold: number;
  tier: LeaderboardV3DataThresholdTier;
}

export interface LeaderboardV3DataThresholdTier {
  /** @format int32 */
  id: number;
  name: string;
}

export interface LeaderboardV3Response {
  data: LeaderboardV3Data;
  results: Pagination;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MMRDataImages {
  large: string;
  small: string;
  triangle_down: string;
  triangle_up: string;
}

export interface MMRHistoryV1Data {
  /** @format int32 */
  currenttier: number;
  currenttierpatched: string;
  date: string;
  /** @format int32 */
  date_raw: number;
  /** @format int32 */
  elo: number;
  images: MMRDataImages;
  map: MMRHistoryV1DataMap;
  match_id: string;
  /** @format int32 */
  mmr_change_to_last_game: number;
  /** @format int32 */
  ranking_in_tier: number;
  season_id: string;
}

export interface MMRHistoryV1DataMap {
  id: string;
  name: string;
}

export interface MMRHistoryV1Response {
  data: MMRHistoryV1Data[];
  name: string;
  /**
   * @format int32
   * @min 0
   */
  status: number;
  tag: string;
}

export interface MMRHistoryV2Data {
  account: MMRV3Account;
  history: MMRHistoryV2History[];
}

/** Competitive update. Optional upstream fields are null when unavailable; tiers retain original IDs with season-aware names, and ELO is calculated from the original ID. */
export interface MMRHistoryV2History {
  /** @format int32 */
  afk_penalty?: number | null;
  competitive_movement?: string | null;
  /** @format date-time */
  date: string;
  /** @format int32 */
  elo: number;
  is_placement_match?: boolean | null;
  /** @format int32 */
  last_change: number;
  map: MapIdNameCombo;
  /** @format uuid */
  match_id: string;
  /**
   * Match duration in milliseconds; null when unavailable.
   * @format int64
   * @min 0
   */
  match_length?: number | null;
  /** @format int32 */
  new_map_incentive_rr_forgiven?: number | null;
  queue_id?: string | null;
  /** @format int32 */
  refunded_rr: number;
  /** @format int32 */
  rr: number;
  /** @format int32 */
  rr_before_update?: number | null;
  /** @format double */
  rr_penalty?: number | null;
  /** @format int32 */
  rr_performance_bonus?: number | null;
  season: SeasonIdShortCombo;
  tier: TierIdNameCombo;
  tier_before_update?: null | TierIdNameCombo;
  was_derank_protected: boolean;
  was_derank_protection_replenished?: boolean | null;
}

export interface MMRHistoryV2Response {
  data: MMRHistoryV2Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MMRV1Data {
  /** @format int32 */
  currenttier: number;
  currenttierpatched: string;
  /** @format int32 */
  elo: number;
  images: MMRDataImages;
  /** @format int32 */
  mmr_change_to_last_game: number;
  name: string;
  old: boolean;
  /** @format int32 */
  ranking_in_tier: number;
  tag: string;
}

export interface MMRV1Response {
  data: MMRV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MMRV2CurrentData {
  /** @format int32 */
  currenttier: number;
  currenttierpatched: string;
  /** @format int32 */
  elo: number;
  /** @format int32 */
  games_needed_for_rating: number;
  images: MMRDataImages;
  /** @format int32 */
  mmr_change_to_last_game: number;
  old: boolean;
  /** @format int32 */
  ranking_in_tier: number;
}

export interface MMRV2Data {
  by_season: any;
  current_data: MMRV2CurrentData;
  highest_rank: MMRV2HighestRank;
  name: string;
  puuid: string;
  tag: string;
}

export interface MMRV2HighestRank {
  old: boolean;
  patched_tier: string;
  season: string;
  /** @format int32 */
  tier: number;
}

export interface MMRV2Response {
  data: MMRV2Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MMRV3Account {
  name: string;
  /** @format uuid */
  puuid: string;
  tag: string;
}

export interface MMRV3Current {
  /** @format int32 */
  elo: number;
  /** @format int32 */
  games_needed_for_leaderboard: number;
  /** @format int32 */
  games_needed_for_rating: number;
  is_at_rank_protected_tier?: boolean | null;
  /** @format int32 */
  last_change: number;
  leaderboard_placement?: null | MMRV3LeaderboardPlacement;
  /** @format int32 */
  rank_protection_shields: number;
  rank_protection_status?: string | null;
  /** @format int32 */
  rr: number;
  tier: TierIdNameCombo;
}

export interface MMRV3Data {
  account: MMRV3Account;
  current: MMRV3Current;
  /** Competitive update. Optional upstream fields are null when unavailable; tiers retain original IDs with season-aware names, and ELO is calculated from the original ID. */
  latest_update: MMRHistoryV2History;
  lifetime_prestige?: object | null;
  peak?: null | MMRV3Peak;
  ranked_state: MMRV3RankedState;
  seasonal: MMRV3Seasonal[];
}

export interface MMRV3LeaderboardPlacement {
  /**
   * @format int32
   * @min 0
   */
  rank: number;
  /** @format date-time */
  updated_at: string;
}

export interface MMRV3LifetimePrestige {
  /**
   * @format int32
   * @min 0
   */
  count: number;
}

export interface MMRV3Peak {
  ranking_schema: string;
  /** @format int32 */
  rr: number;
  season: SeasonIdShortCombo;
  tier: TierIdNameCombo;
}

export interface MMRV3RankedState {
  is_act_rank_badge_hidden?: boolean | null;
  is_leaderboard_anonymized?: boolean | null;
}

export interface MMRV3Response {
  data: MMRV3Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MMRV3Seasonal {
  /** Legacy tier-name mapping of upstream seasonal Rank, retained for compatibility. The upstream meaning of Rank is unverified; do not treat this as leaderboard placement. */
  act_rank: TierIdNameCombo;
  act_wins: TierIdNameCombo[];
  /** @format int32 */
  end_rr: number;
  end_tier: TierIdNameCombo;
  /** @format int32 */
  games: number;
  /** @format int32 */
  games_needed_for_rating: number;
  leaderboard_placement?: null | MMRV3LeaderboardPlacement;
  prestige?: object | null;
  ranking_schema: string;
  season: SeasonIdShortCombo;
  /** @format int32 */
  wins: number;
  /** @format int32 */
  wins_with_placements: number;
}

export interface MMRV3SeasonalPrestige {
  /** @format int32 */
  delta: number;
  /**
   * @format int32
   * @min 0
   */
  total: number;
}

export interface MapIdNameCombo {
  id: string;
  name: string;
}

export interface MatchesV2Data {
  coaches: MatchesV2DataCoach[];
  kills: MatchesV2DataKill[];
  metadata: MatchesV2DataMetadata;
  observers: MatchesV2DataObserver[];
  players: MatchesV2DataPlayers;
  rounds: MatchesV2DataRound[];
  teams: MatchesV2DataTeams;
}

export interface MatchesV2DataCoach {
  puuid: string;
  team: string;
}

export interface MatchesV2DataKill {
  assistants: MatchesV2DataRoundPlayerStatsKillEventsAssistants[];
  damage_weapon_assets: MatchesV2DataRoundPlayerStatsKillEventsAssets;
  damage_weapon_id: string;
  damage_weapon_name?: string | null;
  /**
   * @format int64
   * @min 0
   */
  kill_time_in_match: number;
  /**
   * @format int64
   * @min 0
   */
  kill_time_in_round: number;
  killer_display_name: string;
  killer_puuid: string;
  killer_team: string;
  player_locations_on_kill: MatchesV2DataRoundPlayerLocationsOnEvent[];
  /**
   * @format int32
   * @min 0
   */
  round: number;
  secondary_fire_mode: boolean;
  victim_death_location: MatchesV2DataRoundEventLocation;
  victim_display_name: string;
  victim_puuid: string;
  victim_team: string;
}

export interface MatchesV2DataMetadata {
  cluster?: string | null;
  /**
   * @format int64
   * @min 0
   */
  game_length: number;
  /**
   * @format int64
   * @min 0
   */
  game_start: number;
  game_start_patched: string;
  game_version: string;
  map?: string | null;
  matchid: string;
  mode?: string | null;
  mode_id: string;
  platform: string;
  premier_info: MatchesV2DataMetadataPremierInfo;
  queue?: string | null;
  region?: string | null;
  /**
   * @format int32
   * @min 0
   */
  rounds_played: number;
  season_id: string;
}

export interface MatchesV2DataMetadataPremierInfo {
  matchup_id?: string | null;
  tournament_id?: string | null;
}

export interface MatchesV2DataObserver {
  /**
   * @format int32
   * @min 0
   */
  level: number;
  name: string;
  party_id: string;
  platform: MatchesV2DataPlatform;
  player_card: string;
  player_title: string;
  puuid: string;
  session_playtime: MatchesV2DataPlayerSessionPlaytime;
  tag: string;
  team: string;
}

export interface MatchesV2DataPlatform {
  os: MatchesV2DataPlatformOs;
  type: string;
}

export interface MatchesV2DataPlatformOs {
  name: string;
  version: string;
}

export interface MatchesV2DataPlayer {
  ability_casts: MatchesV2DataPlayerAbilityCasts;
  assets: MatchesV2DataPlayerAssets;
  behavior: MatchesV2DataPlayerBehavior;
  character?: string | null;
  /**
   * @format int32
   * @min 0
   */
  currenttier: number;
  currenttier_patched: string;
  /** @format int32 */
  damage_made: number;
  /** @format int32 */
  damage_received: number;
  economy: MatchesV2DataPlayerEconomy;
  /**
   * @format int32
   * @min 0
   */
  level: number;
  name: string;
  party_id: string;
  platform: MatchesV2DataPlatform;
  player_card: string;
  player_title: string;
  puuid: string;
  session_playtime: MatchesV2DataPlayerSessionPlaytime;
  stats: MatchesV2DataPlayerStats;
  tag: string;
  team: string;
}

export interface MatchesV2DataPlayerAbilityCasts {
  /**
   * @format int32
   * @min 0
   */
  c_cast?: number | null;
  /**
   * @format int32
   * @min 0
   */
  e_cast?: number | null;
  /**
   * @format int32
   * @min 0
   */
  q_cast?: number | null;
  /**
   * @format int32
   * @min 0
   */
  x_cast?: number | null;
}

export interface MatchesV2DataPlayerAssets {
  agent: MatchesV2DataPlayerAssetsAgent;
  card: MatchesV2DataPlayerAssetsCard;
}

export interface MatchesV2DataPlayerAssetsAgent {
  bust: string;
  full: string;
  killfeed: string;
  small: string;
}

export interface MatchesV2DataPlayerAssetsCard {
  large: string;
  small: string;
  wide: string;
}

export interface MatchesV2DataPlayerBehavior {
  /** @format float */
  afk_rounds: number;
  friendly_fire: MatchesV2DataPlayerBehaviorFriendlyFire;
  /** @format float */
  rounds_in_spawn?: number | null;
}

export interface MatchesV2DataPlayerBehaviorFriendlyFire {
  /** @format float */
  incoming?: number | null;
  /** @format float */
  outgoing?: number | null;
}

export interface MatchesV2DataPlayerEconomy {
  loadout_value: MatchesV2DataPlayerEconomyValue;
  spent: MatchesV2DataPlayerEconomyValue;
}

export interface MatchesV2DataPlayerEconomyValue {
  /** @format float */
  average: number;
  /** @format int32 */
  overall: number;
}

export interface MatchesV2DataPlayerSessionPlaytime {
  /**
   * @format int32
   * @min 0
   */
  milliseconds: number;
  /**
   * @format int32
   * @min 0
   */
  minutes: number;
  /**
   * @format int32
   * @min 0
   */
  seconds: number;
}

export interface MatchesV2DataPlayerStats {
  /**
   * @format int32
   * @min 0
   */
  assists: number;
  /**
   * @format int32
   * @min 0
   */
  bodyshots: number;
  /**
   * @format int32
   * @min 0
   */
  deaths: number;
  /**
   * @format int32
   * @min 0
   */
  headshots: number;
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /**
   * @format int32
   * @min 0
   */
  legshots: number;
  /** @format int32 */
  score: number;
}

export interface MatchesV2DataPlayers {
  all_players: MatchesV2DataPlayer[];
  blue: MatchesV2DataPlayer[];
  red: MatchesV2DataPlayer[];
}

export interface MatchesV2DataRound {
  bomb_defused: boolean;
  bomb_planted: boolean;
  defuse_events: MatchesV2DataRoundDefuseEvents;
  end_type: string;
  plant_events: MatchesV2DataRoundPlantEvents;
  player_stats: MatchesV2DataRoundPlayerStats[];
  winning_team: string;
}

export interface MatchesV2DataRoundDefuseEvents {
  defuse_location?: null | MatchesV2DataRoundEventLocation;
  /**
   * @format int64
   * @min 0
   */
  defuse_time_in_round?: number | null;
  defused_by?: null | MatchesV2DataRoundPlayer;
  player_locations_on_defuse?: any[] | null;
}

export interface MatchesV2DataRoundEventLocation {
  /** @format int32 */
  x: number;
  /** @format int32 */
  y: number;
}

export interface MatchesV2DataRoundPlantEvents {
  plant_location?: null | MatchesV2DataRoundEventLocation;
  plant_site?: string | null;
  /**
   * @format int64
   * @min 0
   */
  plant_time_in_round?: number | null;
  planted_by?: null | MatchesV2DataRoundPlayer;
  player_locations_on_plant?: any[] | null;
}

export interface MatchesV2DataRoundPlayer {
  display_name: string;
  puuid: string;
  team: string;
}

export interface MatchesV2DataRoundPlayerLocationsOnEvent {
  location: MatchesV2DataRoundEventLocation;
  player_display_name: string;
  player_puuid: string;
  player_team: string;
  /** @format float */
  view_radians: number;
}

export interface MatchesV2DataRoundPlayerStats {
  ability_casts: MatchesV2DataRoundPlayerStatsAbilityCasts;
  /**
   * @format int32
   * @min 0
   */
  bodyshots: number;
  /**
   * @format int32
   * @min 0
   */
  damage: number;
  damage_events: MatchesV2DataRoundPlayerStatsDamageEvents[];
  economy: MatchesV2DataRoundPlayerStatsEconomy;
  /**
   * @format int32
   * @min 0
   */
  headshots: number;
  kill_events: MatchesV2DataRoundPlayerStatsKillEvents[];
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /**
   * @format int32
   * @min 0
   */
  legshots: number;
  player_display_name: string;
  player_puuid: string;
  player_team: string;
  /** @format int32 */
  score: number;
  stayed_in_spawn: boolean;
  was_afk: boolean;
  was_penalized: boolean;
}

export interface MatchesV2DataRoundPlayerStatsAbilityCasts {
  /**
   * @format int32
   * @min 0
   */
  c_casts?: number | null;
  /**
   * @format int32
   * @min 0
   */
  e_casts?: number | null;
  /**
   * @format int32
   * @min 0
   */
  q_casts?: number | null;
  /**
   * @format int32
   * @min 0
   */
  x_casts?: number | null;
}

export interface MatchesV2DataRoundPlayerStatsDamageEvents {
  /**
   * @format int32
   * @min 0
   */
  bodyshots: number;
  /**
   * @format int32
   * @min 0
   */
  damage: number;
  /**
   * @format int32
   * @min 0
   */
  headshots: number;
  /**
   * @format int32
   * @min 0
   */
  legshots: number;
  receiver_display_name: string;
  receiver_puuid: string;
  receiver_team: string;
}

export interface MatchesV2DataRoundPlayerStatsEconomy {
  armor: MatchesV2DataRoundPlayerStatsEconomyEquipmentArmor;
  /**
   * @format int32
   * @min 0
   */
  loadout_value: number;
  /**
   * @format int32
   * @min 0
   */
  remaining: number;
  /** @format int32 */
  spent: number;
  weapon: MatchesV2DataRoundPlayerStatsEconomyEquipmentWeapon;
}

export interface MatchesV2DataRoundPlayerStatsEconomyEquipmentArmor {
  assets: MatchesV2DataRoundPlayerStatsEconomyEquipmentAssetsArmor;
  id?: string | null;
  name?: string | null;
}

export interface MatchesV2DataRoundPlayerStatsEconomyEquipmentAssets {
  display_icon?: string | null;
  killfeed_icon?: string | null;
}

export interface MatchesV2DataRoundPlayerStatsEconomyEquipmentAssetsArmor {
  display_icon?: string | null;
}

export interface MatchesV2DataRoundPlayerStatsEconomyEquipmentWeapon {
  assets: MatchesV2DataRoundPlayerStatsEconomyEquipmentAssets;
  id?: string | null;
  name?: string | null;
}

export interface MatchesV2DataRoundPlayerStatsKillEvents {
  assistants: MatchesV2DataRoundPlayerStatsKillEventsAssistants[];
  damage_weapon_assets: MatchesV2DataRoundPlayerStatsKillEventsAssets;
  damage_weapon_id: string;
  damage_weapon_name?: string | null;
  /**
   * @format int64
   * @min 0
   */
  kill_time_in_match: number;
  /**
   * @format int64
   * @min 0
   */
  kill_time_in_round: number;
  killer_display_name: string;
  killer_puuid: string;
  killer_team: string;
  player_locations_on_kill: MatchesV2DataRoundPlayerLocationsOnEvent[];
  secondary_fire_mode: boolean;
  victim_death_location: MatchesV2DataRoundEventLocation;
  victim_display_name: string;
  victim_puuid: string;
  victim_team: string;
}

export interface MatchesV2DataRoundPlayerStatsKillEventsAssets {
  display_icon?: string | null;
  killfeed_icon?: string | null;
}

export interface MatchesV2DataRoundPlayerStatsKillEventsAssistants {
  assistant_display_name: string;
  assistant_puuid: string;
  assistant_team: string;
}

export interface MatchesV2DataTeam {
  has_won?: boolean | null;
  roster?: null | MatchesV2DataTeamRoster;
  /**
   * @format int32
   * @min 0
   */
  rounds_lost?: number | null;
  /**
   * @format int32
   * @min 0
   */
  rounds_won?: number | null;
}

export interface MatchesV2DataTeamRoster {
  customization: MatchesV2DataTeamRosterCustomization;
  id: string;
  members: string[];
  name: string;
  tag: string;
}

export interface MatchesV2DataTeamRosterCustomization {
  icon: string;
  image: string;
  primary_color: string;
  secondary_color: string;
  tertiary_color: string;
}

export interface MatchesV2DataTeams {
  blue: MatchesV2DataTeam;
  red: MatchesV2DataTeam;
}

export interface MatchesV2Response {
  data: MatchesV2Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MatchesV3ListResponse {
  data: MatchesV3ListResponseData[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MatchesV3ListResponseData {
  coaches: MatchesV2DataCoach[];
  is_available: boolean;
  kills: MatchesV2DataKill[];
  metadata?: null | MatchesV2DataMetadata;
  observers: MatchesV2DataObserver[];
  players?: null | MatchesV2DataPlayers;
  rounds: MatchesV2DataRound[];
  teams?: null | MatchesV2DataTeams;
}

export interface MatchesV4Data {
  coaches: MatchesV4DataCoach[];
  kills: MatchesV4DataKill[];
  metadata: MatchesV4DataMetadata;
  observers: MatchesV4DataObserver[];
  players: MatchesV4DataPlayer[];
  rounds: MatchesV4DataRound[];
  teams: MatchesV4DataTeam[];
}

export interface MatchesV4DataCoach {
  puuid: string;
  team_id: string;
}

export interface MatchesV4DataKill {
  assistants: MatchesV4DataRoundPlayer[];
  killer: MatchesV4DataRoundPlayer;
  location: MatchesV4DataRoundLocation;
  player_locations: MatchesV4DataRoundPlayerLocations[];
  /**
   * @format int32
   * @min 0
   */
  round: number;
  secondary_fire_mode: boolean;
  /**
   * @format int64
   * @min 0
   */
  time_in_match_in_ms: number;
  /**
   * @format int64
   * @min 0
   */
  time_in_round_in_ms: number;
  victim: MatchesV4DataRoundPlayer;
  weapon: MatchesV4DataRoundPlayerStatsEconomyWeapon;
}

export interface MatchesV4DataMetadata {
  cluster?: string | null;
  /**
   * Match duration in milliseconds.
   * @format int64
   * @min 0
   */
  game_length_in_ms: number;
  game_version: string;
  is_completed: boolean;
  map: MapIdNameCombo;
  /** @format uuid */
  match_id: string;
  mvp?: null | MatchesV4DataRoundPlayer;
  party_rr_penaltys: MatchesV4DataMetadataPartyRRPenalty[];
  platform: string;
  /** @default null */
  premier?: any;
  queue: MatchesV4DataMetadataQueue;
  region?: string | null;
  season: SeasonIdShortCombo;
  /** @format date-time */
  started_at: string;
}

export interface MatchesV4DataMetadataPartyRRPenalty {
  party_id: string;
  /** @format float */
  penalty: number;
}

export interface MatchesV4DataMetadataQueue {
  id: string;
  mode_type?: string | null;
  name?: string | null;
}

export interface MatchesV4DataObserver {
  /**
   * @format int32
   * @min 0
   */
  account_level: number;
  card_id: string;
  name: string;
  party_id: string;
  puuid: string;
  /**
   * @format int32
   * @min 0
   */
  session_playtime_in_ms: number;
  tag: string;
  title_id: string;
}

/** Join teams by team_id, not team_number or array position. Optional additions are null when unavailable. drafted_ability_casts is [] when reported empty. */
export interface MatchesV4DataPlayer {
  ability_casts: MatchesV4DataPlayerAbilityCasts;
  /**
   * @format int32
   * @min 0
   */
  account_level: number;
  agent: AgentIdNameCombo;
  behavior: MatchesV4DataPlayerBehavior;
  customization: MatchesV4DataPlayerCustomization;
  drafted_ability_casts?: any[] | null;
  economy: MatchesV4DataPlayerEconomy;
  name: string;
  party_id: string;
  performance?: null | MatchesV4DataPlayerPerformance;
  platform: string;
  puuid: string;
  /**
   * @format int32
   * @min 0
   */
  session_playtime_in_ms: number;
  stats: MatchesV4DataPlayerStats;
  tag: string;
  team_id: string;
  /**
   * @format int32
   * @min 0
   */
  team_number?: number | null;
  tier: TierIdNameCombo;
}

export interface MatchesV4DataPlayerAbilityCasts {
  /**
   * @format int32
   * @min 0
   */
  ability1?: number | null;
  /**
   * @format int32
   * @min 0
   */
  ability2?: number | null;
  /**
   * @format int32
   * @min 0
   */
  grenade?: number | null;
  /**
   * @format int32
   * @min 0
   */
  ultimate?: number | null;
}

export interface MatchesV4DataPlayerBehavior {
  /** @format float */
  afk_rounds: number;
  friendly_fire: MatchesV4DataPlayerBehaviorFriendlyFire;
  /** @format float */
  rounds_in_spawn: number;
}

export interface MatchesV4DataPlayerBehaviorFriendlyFire {
  /** @format float */
  incoming: number;
  /** @format float */
  outgoing: number;
}

export interface MatchesV4DataPlayerBloomline {
  clip_id: string;
  hype_id: string;
  /**
   * @format int32
   * @min 0
   */
  level: number;
  plank_background_id: string;
}

export interface MatchesV4DataPlayerCustomization {
  bloomline?: null | MatchesV4DataPlayerBloomline;
  card: string;
  preferred_level_border?: string | null;
  title: string;
}

/** Drafted ability ID. name is null when no authoritative ability name is available. */
export interface MatchesV4DataPlayerDraftedAbility {
  /** @format uuid */
  id: string;
  name?: string | null;
}

/** Casts at one ability upgrade level and branch. Slots: grenade, ability1, ability2, ultimate. */
export interface MatchesV4DataPlayerDraftedAbilityCast {
  /** Drafted ability ID. name is null when no authoritative ability name is available. */
  ability: MatchesV4DataPlayerDraftedAbility;
  branch?: string | null;
  /**
   * @format int32
   * @min 0
   */
  casts: number;
  /**
   * @format int32
   * @min 0
   */
  level: number;
  slot: string;
}

export interface MatchesV4DataPlayerEconomy {
  loadout_value: MatchesV4DataPlayerEconomyLoadoutValue;
  spent: MatchesV4DataPlayerEconomySpent;
}

export interface MatchesV4DataPlayerEconomyLoadoutValue {
  /**
   * Loadout value in credits per round played by this player; zero when rounds played is zero.
   * @format float
   */
  average: number;
  /**
   * Sum of loadout values in credits across reported player rounds.
   * @format int32
   */
  overall: number;
}

export interface MatchesV4DataPlayerEconomySpent {
  /**
   * Credits spent per round played by this player; zero when rounds played is zero.
   * @format float
   */
  average: number;
  /**
   * Total credits spent across reported player rounds.
   * @format int32
   */
  overall: number;
}

/** Riot performance evaluation, separate from stats.score and raw match statistics. Null values are unavailable, not zero. */
export interface MatchesV4DataPlayerPerformance {
  /** Performance values, not event counts or damage totals. adjusted_deaths can be negative; no percentage scale is implied. */
  breakdown: MatchesV4DataPlayerPerformanceBreakdown;
  ratings?: null | MatchesV4DataPlayerPerformanceRatings;
  /** @format double */
  score?: number | null;
}

/** Performance values, not event counts or damage totals. adjusted_deaths can be negative; no percentage scale is implied. */
export interface MatchesV4DataPlayerPerformanceBreakdown {
  /**
   * @format double
   * @example -1.5
   */
  adjusted_deaths?: number | null;
  /** @format double */
  adjusted_kills?: number | null;
  /** @format double */
  assists?: number | null;
  /** @format double */
  damage?: number | null;
  /** @format double */
  defuses?: number | null;
  /** @format double */
  plants?: number | null;
  /** @format double */
  trades?: number | null;
  /** @format double */
  utility_usage?: number | null;
}

/** Known trends: double_down, down, neutral, up, double_up. Unknown upstream trends are preserved. */
export interface MatchesV4DataPlayerPerformanceCombatRatings {
  damage: string;
  death_impact: string;
  kill_impact: string;
  trades?: string | null;
}

/** Known grades: pass, merit, distinction. Unknown upstream grades are preserved. */
export interface MatchesV4DataPlayerPerformanceRatings {
  combat?: null | MatchesV4DataPlayerPerformanceCombatRatings;
  grade: string;
  utility?: null | MatchesV4DataPlayerPerformanceUtilityRatings;
}

/** Known trends: double_down, down, neutral, up, double_up. Unknown upstream trends are preserved. */
export interface MatchesV4DataPlayerPerformanceUtilityRatings {
  assists: string;
  defuses: string;
  plants: string;
  utility_usage: string;
}

export interface MatchesV4DataPlayerStats {
  /**
   * @format int32
   * @min 0
   */
  assists: number;
  /**
   * @format int32
   * @min 0
   */
  bodyshots: number;
  damage: MatchesV4DataPlayerStatsDamage;
  /**
   * @format int32
   * @min 0
   */
  deaths: number;
  /**
   * @format int32
   * @min 0
   */
  headshots: number;
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /**
   * @format int32
   * @min 0
   */
  legshots: number;
  /** @format int32 */
  score: number;
}

export interface MatchesV4DataPlayerStatsDamage {
  /** @format int32 */
  dealt: number;
  /** @format int32 */
  received: number;
}

export interface MatchesV4DataRound {
  ceremony: string;
  ceremony_player?: null | MatchesV4DataRoundPlayer;
  ceremony_team?: string | null;
  defuse?: null | MatchesV4DataRoundDefuse;
  first_blood?: null | MatchesV4DataRoundPlayer;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  plant?: null | MatchesV4DataRoundPlant;
  result: string;
  stats: MatchesV4DataRoundPlayerStats[];
  winning_team: string;
  winning_team_role?: string | null;
}

export interface MatchesV4DataRoundDefuse {
  location: MatchesV4DataRoundLocation;
  player: MatchesV4DataRoundPlayer;
  player_locations: MatchesV4DataRoundPlayerLocations[];
  /** @format int32 */
  round_time_in_ms: number;
}

export interface MatchesV4DataRoundLocation {
  /** @format int32 */
  x: number;
  /** @format int32 */
  y: number;
}

export interface MatchesV4DataRoundPlant {
  location: MatchesV4DataRoundLocation;
  player: MatchesV4DataRoundPlayer;
  player_locations: MatchesV4DataRoundPlayerLocations[];
  /** @format int32 */
  round_time_in_ms: number;
  site: string;
}

export interface MatchesV4DataRoundPlayer {
  name: string;
  puuid: string;
  tag: string;
  team: string;
}

export interface MatchesV4DataRoundPlayerLocations {
  location: MatchesV4DataRoundLocation;
  player: MatchesV4DataRoundPlayer;
  /** @format float */
  view_radians: number;
}

export interface MatchesV4DataRoundPlayerStats {
  ability_casts: MatchesV4DataRoundPlayerStatsAbilityCasts;
  damage_events: MatchesV4DataRoundPlayerStatsDamageEvents[];
  economy: MatchesV4DataRoundPlayerStatsEconomy;
  player: MatchesV4DataRoundPlayer;
  received_penalty: boolean;
  stats: MatchesV4DataRoundPlayerStatsStats;
  stayed_in_spawn: boolean;
  was_afk: boolean;
}

export interface MatchesV4DataRoundPlayerStatsAbilityCasts {
  /**
   * @format int32
   * @min 0
   */
  ability_1?: number | null;
  /**
   * @format int32
   * @min 0
   */
  ability_2?: number | null;
  /**
   * @format int32
   * @min 0
   */
  grenade?: number | null;
  /**
   * @format int32
   * @min 0
   */
  ultimate?: number | null;
}

export interface MatchesV4DataRoundPlayerStatsDamageEvents {
  /**
   * @format int32
   * @min 0
   */
  bodyshots: number;
  /**
   * @format int32
   * @min 0
   */
  damage: number;
  /**
   * @format int32
   * @min 0
   */
  headshots: number;
  /**
   * @format int32
   * @min 0
   */
  legshots: number;
  player: MatchesV4DataRoundPlayer;
}

export interface MatchesV4DataRoundPlayerStatsEconomy {
  armor?: null | MatchesV4DataRoundPlayerStatsEconomyArmor;
  /** @format int32 */
  loadout_value: number;
  /** @format int32 */
  remaining: number;
  weapon?: null | MatchesV4DataRoundPlayerStatsEconomyWeapon;
}

export interface MatchesV4DataRoundPlayerStatsEconomyArmor {
  id: string;
  name?: string | null;
}

export interface MatchesV4DataRoundPlayerStatsEconomyWeapon {
  id?: string | null;
  name?: string | null;
  type?: string | null;
}

export interface MatchesV4DataRoundPlayerStatsStats {
  /**
   * @format int32
   * @min 0
   */
  bodyshots: number;
  /**
   * @format int32
   * @min 0
   */
  headshots: number;
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /**
   * @format int32
   * @min 0
   */
  legshots: number;
  /** @format int32 */
  score: number;
}

/** Join teams by the opaque team_id; team_number is an upstream number, not an array index. */
export interface MatchesV4DataTeam {
  health?: null | MatchesV4DataTeamHealth;
  mvp?: null | MatchesV4DataRoundPlayer;
  /**
   * @format int32
   * @min 0
   */
  placement?: number | null;
  premier_roster?: null | MatchesV4DataTeamPremierRoster;
  rounds: MatchesV4DataTeamRounds;
  team_id: string;
  /**
   * @format int32
   * @min 0
   */
  team_number?: number | null;
  won: boolean;
}

export interface MatchesV4DataTeamHealth {
  /**
   * @format int32
   * @min 0
   */
  remaining: number;
  /**
   * @format int32
   * @min 0
   */
  starting: number;
}

export interface MatchesV4DataTeamPremierRoster {
  customization: MatchesV4DataTeamPremierRosterCustomization;
  id: string;
  members: string[];
  name: string;
  tag: string;
}

export interface MatchesV4DataTeamPremierRosterCustomization {
  icon: string;
  image: string;
  primary_color: string;
  secondary_color: string;
  tertiary_color: string;
}

export interface MatchesV4DataTeamRounds {
  /**
   * @format int32
   * @min 0
   */
  lost: number;
  /**
   * @format int32
   * @min 0
   */
  won: number;
}

export interface MatchesV4HistoryResponse {
  data: MatchesV4Data[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface MatchesV4Response {
  data: MatchesV4Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface Pagination {
  /** @format int32 */
  after: number;
  /** @format int32 */
  before: number;
  /** @format int32 */
  returned: number;
  /** @format int32 */
  total: number;
}

export interface PremierSearchResponse {
  data: PremierTeamLiteResponseData[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface PremierTeamGamesLeagueString {
  id: string;
  /** @format int32 */
  points_after: number;
  /** @format int32 */
  points_before: number;
  started_at: string;
}

export interface PremierTeamGamesTournament {
  matches: string[];
  /** @format int32 */
  placement: number;
  /** @format int32 */
  placement_league_bonus: number;
  /** @format int32 */
  points_after: number;
  /** @format int32 */
  points_before: number;
  tournament_id: string;
}

export interface PremierTeamHistoryV1Response {
  data: PremierTeamHistoryV1ResponseData;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface PremierTeamHistoryV1ResponseData {
  league_matches: PremierTeamGamesLeagueString[];
  tournament_matches: PremierTeamGamesTournament[];
}

export interface PremierTeamLiteResponseData {
  affinity: string;
  conference: string;
  customization: PremierTeamV1ResponseDataCustomization;
  /** @format int32 */
  division: number;
  id: string;
  /** @format int32 */
  losses: number;
  name: string;
  ranked: boolean;
  /** @format int32 */
  ranking: number;
  region: string;
  /** @format int32 */
  score: number;
  tag: string;
  updated_at: string;
  /** @format int32 */
  wins: number;
}

export interface PremierTeamMember {
  name?: string | null;
  puuid: string;
  tag?: string | null;
}

export interface PremierTeamV1Response {
  data: PremierTeamV1ResponseData;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface PremierTeamV1ResponseData {
  customization: PremierTeamV1ResponseDataCustomization;
  enrolled: boolean;
  id: string;
  member: PremierTeamMember[];
  name: string;
  placement: PremierTeamV1ResponseDataPlacement;
  ranked: boolean;
  stats: PremierTeamV1ResponseDataStats;
  tag: string;
}

export interface PremierTeamV1ResponseDataCustomization {
  icon: string;
  image: string;
  primary: string;
  secondary: string;
  tertiary: string;
}

export interface PremierTeamV1ResponseDataPlacement {
  conference: string;
  /** @format int32 */
  division: number;
  /** @format int32 */
  place: number;
  /** @format int32 */
  points: number;
}

export interface PremierTeamV1ResponseDataStats {
  /** @format int32 */
  losses: number;
  /** @format int32 */
  matches: number;
  /** @format int32 */
  rounds_lost: number;
  /** @format int32 */
  rounds_won: number;
  /** @format int32 */
  wins: number;
}

export interface PremierTeamV2Member {
  joined_at: string;
  puuid: string;
  role: PremierTeamV2Role;
}

export interface PremierTeamV2Placement {
  conference: string;
  /**
   * @format int32
   * @min 0
   */
  division: number;
  is_provisional: boolean;
  /**
   * @format int32
   * @min 0
   */
  points: number;
}

export interface PremierTeamV2Response {
  data: PremierTeamV2ResponseData;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface PremierTeamV2ResponseData {
  created_at: string;
  current_season: PremierTeamV2Season;
  customization: PremierTeamV1ResponseDataCustomization;
  id: string;
  member: PremierTeamV2Member[];
  name: string;
  seasons: PremierTeamV2Season[];
  tag: string;
}

export interface PremierTeamV2Role {
  /**
   * @format int32
   * @min 0
   */
  id: number;
  name: string;
}

export interface PremierTeamV2Rounds {
  /**
   * @format int32
   * @min 0
   */
  lost: number;
  /**
   * @format int32
   * @min 0
   */
  won: number;
}

export interface PremierTeamV2Season {
  crest: string;
  enrolled: boolean;
  has_earned_prestige: boolean;
  has_earned_promotion_for_next_season: boolean;
  id: string;
  name?: string | null;
  placement: PremierTeamV2Placement;
  promotion_applied: boolean;
  stats: PremierTeamV2Stats;
}

export interface PremierTeamV2Stats {
  /**
   * @format int32
   * @min 0
   */
  losses: number;
  /**
   * @format int32
   * @min 0
   */
  matches: number;
  rounds: PremierTeamV2Rounds;
  /**
   * @format int32
   * @min 0
   */
  wins: number;
}

export interface PremiumPlanResponse {
  _id?: null | BsonObjectIdResponse;
  active: boolean;
  /** @format double */
  background_requests_cost: number | null;
  /** @format int32 */
  cache_ttl_seconds: number;
  features: string[];
  id: string;
  name: string;
  rate_limits: PremiumRateLimitResponse[];
  /** @format int32 */
  webhook_poll_interval_seconds: number;
  /** @format int32 */
  webhook_user_limit: number;
}

export interface PremiumRateLimitResponse {
  /** @format int32 */
  interval_minutes: number;
  /** @format int32 */
  requests: number;
}

export interface PremiumWebhookDeleteData {
  deleted: boolean;
}

export interface PremiumWebhookDeleteResponse {
  data: PremiumWebhookDeleteData;
}

export interface PremiumWebhookEnrichedUserResponse {
  _id: null | BsonObjectIdResponse;
  /** BSON Extended JSON datetime; milliseconds since the Unix epoch are encoded as a string. */
  created_at: BsonDateTimeResponse;
  display_name: string | null;
  display_tag: string | null;
  enabled: boolean;
  events: PremiumWebhookEvent[];
  last_checked_at: null | BsonDateTimeResponse;
  last_match: string | null;
  /** @format int32 */
  last_mmr: number | null;
  /** @format uuid */
  puuid: string;
  region: string;
  /** BSON Extended JSON datetime; milliseconds since the Unix epoch are encoded as a string. */
  updated_at: BsonDateTimeResponse;
  userid: string;
}

export interface PremiumWebhookGetData {
  plan: null | PremiumPlanResponse;
  settings: null | PremiumWebhookSettingsResponse;
  users: PremiumWebhookEnrichedUserResponse[];
}

export interface PremiumWebhookGetResponse {
  data: PremiumWebhookGetData;
}

export interface PremiumWebhookSettingsResponse {
  _id?: null | BsonObjectIdResponse;
  /** @format int32 */
  consecutive_failures: number;
  /** BSON Extended JSON datetime; milliseconds since the Unix epoch are encoded as a string. */
  created_at: BsonDateTimeResponse;
  disabled_at?: null | BsonDateTimeResponse;
  disabled_reason?: string | null;
  enabled: boolean;
  events: PremiumWebhookEvent[];
  match_response_schema: PremiumWebhookMatchVersion;
  mmr_history_response_schema: PremiumWebhookMmrHistoryVersion;
  secret: string;
  /** BSON Extended JSON datetime; milliseconds since the Unix epoch are encoded as a string. */
  updated_at: BsonDateTimeResponse;
  url: string;
  userid: string;
}

export interface PremiumWebhookUpdateData {
  success: boolean;
}

export interface PremiumWebhookUpdateResponse {
  data: PremiumWebhookUpdateData;
}

/** Provide a non-empty PUUID or both name and tag. PUUID takes precedence when both are provided. Event names are case-insensitive; omitted or empty events inherit the webhook settings. Enabled defaults to true. */
export interface PremiumWebhookUserAddRequest {
  /** @default true */
  enabled?: boolean;
  events?: PremiumWebhookEvent[];
  name?: string | null;
  /** @format uuid */
  puuid?: string | null;
  tag?: string | null;
}

export interface PremiumWebhookUserMutationData {
  success: boolean;
  /** Tracked user. Missing last_match, last_mmr and last_checked_at are serialized as null, not omitted. last_match is the polling marker as a string of Unix milliseconds, not a match UUID. last_checked_at, created_at and updated_at are Unix seconds. */
  user: PremiumWebhookUserResponse;
}

export interface PremiumWebhookUserMutationResponse {
  data: PremiumWebhookUserMutationData;
}

/** Tracked user. Missing last_match, last_mmr and last_checked_at are serialized as null, not omitted. last_match is the polling marker as a string of Unix milliseconds, not a match UUID. last_checked_at, created_at and updated_at are Unix seconds. */
export interface PremiumWebhookUserResponse {
  /** @format int64 */
  created_at: number;
  enabled: boolean;
  events: PremiumWebhookEvent[];
  /** @pattern ^[0-9a-fA-F]{24}$ */
  id: string;
  /** @format int64 */
  last_checked_at: number | null;
  last_match: string | null;
  /** @format int32 */
  last_mmr: number | null;
  /** @format uuid */
  puuid: string;
  region: string;
  /** @format int64 */
  updated_at: number;
}

/** Replaces the tracked user's event filters. At least one event is required; omitted or empty events return HTTP 400. Event names are case-insensitive. */
export interface PremiumWebhookUserUpdateRequest {
  /** @minItems 1 */
  events?: PremiumWebhookEvent[];
}

export interface QueueStatusV1 {
  data: QueueStatusV1Data[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface QueueStatusV1Data {
  enabled: boolean;
  game_rules: QueueStatusV1GameRules;
  high_skill: QueueStatusV1HighSkill;
  maps: QueueStatusV1Maps[];
  mode: string;
  mode_id: string;
  /** @format int32 */
  number_of_teams: number;
  party_size: QueueStatusV1PartySize;
  platforms: string[];
  ranked: boolean;
  /** @format int32 */
  required_account_level: number;
  skill_disparity: QueueStatusV1SkillDisparity[];
  /** @format int32 */
  team_size: number;
  tournament: boolean;
}

export interface QueueStatusV1GameRules {
  allow_drop_out: boolean;
  allow_lenient_surrender: boolean;
  allow_overtime_draw_vote: boolean;
  assign_random_agents: boolean;
  overtime_win_by_two: boolean;
  overtime_win_by_two_capped: boolean;
  premier_mode: boolean;
  skip_pregame: boolean;
}

export interface QueueStatusV1HighSkill {
  /** @format int32 */
  max_party_size: number;
  /** @format int32 */
  max_tier: number;
  /** @format int32 */
  min_tier: number;
}

export interface QueueStatusV1IDNamePair {
  /** @min 0 */
  id: number;
  name: string;
}

export interface QueueStatusV1Map {
  id: string;
  name: string;
}

export interface QueueStatusV1Maps {
  enabled: boolean;
  map: QueueStatusV1Map;
}

export interface QueueStatusV1PartySize {
  full_party_bypass: boolean;
  invalid: number[];
  /** @format int32 */
  max: number;
  /** @format int32 */
  min: number;
}

export interface QueueStatusV1SkillDisparity {
  max_tier: QueueStatusV1IDNamePair;
  name: string;
  /** @format int32 */
  tier: number;
}

export interface RawV1ErrorData {
  /**
   * @format int32
   * @min 0
   */
  code: number;
  error: boolean;
  id: string;
}

/** Raw Riot request. Resource names are case-sensitive. Region and platform are case-insensitive; platform defaults to pc. Matchdetails accepts one or multiple match UUIDs, ignores queries, and returns an object for one result or an array for multiple results. Other resources use a player UUID (only the first array entry) and forward queries unchanged; include the leading ? when supplying a query string. */
export interface RawV1Payload {
  /** @default "pc" */
  platform?: null | ValorantPlatform;
  queries?: string | null;
  /** Valorant affinity. Inputs are case-insensitive. */
  region: ValorantAffinity;
  /** Raw Riot resource. Values are case-sensitive. */
  type: RawV1ResourceType;
  /** A UUID string or a nonempty UUID array. Matchdetails fetches every array entry; all other resource types use only the first entry. */
  value: RawV1PayloadValues;
}

/** A UUID string or a nonempty UUID array. Matchdetails fetches every array entry; all other resource types use only the first entry. */
export type RawV1PayloadValues = string | string[];

export interface RawV1Response {
  data: RawV1ResponseData;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export type RawV1ResponseData = any[] | RawV1ErrorData;

export interface SeasonIdShortCombo {
  id: string;
  short: string;
}

export interface SendError {
  errors: APIError[];
}

export interface StatusIncident {
  archive_at?: string | null;
  created_at: string;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  incident_severity: string;
  maintenance_status?: string | null;
  platforms: string[];
  titles: StatusIncidentContent[];
  updated_at?: string | null;
  updates: StatusIncidentUpdate[];
}

export interface StatusIncidentContent {
  content: string;
  locale: string;
}

export interface StatusIncidentUpdate {
  author: string;
  created_at: string;
  /**
   * @format int32
   * @min 0
   */
  id: number;
  publish: boolean;
  publish_locations: string[];
  translations: StatusIncidentContent[];
  updated_at: string;
}

export interface StatusV1 {
  data: StatusV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface StatusV1Data {
  incidents: StatusIncident[];
  maintenances: StatusIncident[];
}

export interface StoreFeaturedV1 {
  FeaturedBundle: FeaturedBundle;
}

export interface StoreFeaturedV1Response {
  data: StoreFeaturedV1;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface StoreFeaturedV2 {
  /**
   * @format int32
   * @min 0
   */
  bundle_price: number;
  bundle_uuid: string;
  expires_at: string;
  items: StoreFeaturedV2Item[];
  /**
   * @format int32
   * @min 0
   */
  seconds_remaining: number;
  whole_sale_only: boolean;
}

export interface StoreFeaturedV2Item {
  /**
   * @format int32
   * @min 0
   */
  amount: number;
  /** @format int32 */
  base_price: number;
  /** @format float */
  discount_percent: number;
  /** @format int32 */
  discounted_price: number;
  image: string | null;
  name: string;
  promo_item: boolean;
  type: string;
  uuid: string;
}

export interface StoreFeaturedV2Response {
  data: StoreFeaturedV2[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface StoredMMR {
  /** @format date-time */
  date: string;
  /** @format int32 */
  elo: number;
  /** @format int32 */
  last_mmr_change: number;
  map: StoredMMRMap;
  /** @format uuid */
  match_id: string;
  /**
   * @format int32
   * @min 0
   */
  ranking_in_tier: number;
  season: StoredMMRSeason;
  tier: StoredMMRTier;
}

export interface StoredMMRMap {
  id: string;
  name: string;
}

export interface StoredMMRResponse {
  data: StoredMMR[];
  results: Pagination;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface StoredMMRSeason {
  id: string;
  short: string;
}

export interface StoredMMRTier {
  /** @format int32 */
  id: number;
  name: string;
}

/** Stored competitive update. Optional enrichment fields are null for older records; tier IDs and ELO preserve the original ranking schema. */
export interface StoredMMRV2 {
  /** @format int32 */
  afk_penalty?: number | null;
  competitive_movement?: string | null;
  /** @format date-time */
  date: string;
  /** @format int32 */
  elo: number;
  is_placement_match?: boolean | null;
  /** @format int32 */
  last_change: number;
  map: MapIdNameCombo;
  /** @format uuid */
  match_id: string;
  /**
   * Match duration in milliseconds; null when unavailable.
   * @format int64
   * @min 0
   */
  match_length?: number | null;
  /** @format int32 */
  new_map_incentive_rr_forgiven?: number | null;
  queue_id?: string | null;
  /** @format int32 */
  refunded_rr: number;
  /** @format int32 */
  rr: number;
  /** @format int32 */
  rr_before_update?: number | null;
  /** @format double */
  rr_penalty?: number | null;
  /** @format int32 */
  rr_performance_bonus?: number | null;
  season: SeasonIdShortCombo;
  tier: TierIdNameCombo;
  tier_before_update?: null | TierIdNameCombo;
  was_derank_protected: boolean;
  was_derank_protection_replenished?: boolean | null;
}

export interface StoredMMRV2Response {
  data: StoredMMRV2[];
  results: Pagination;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface StoredMatch {
  meta: StoredMatchMeta;
  stats: StoredMatchStats;
  teams: StoredMatchTeam;
}

export interface StoredMatchMeta {
  cluster?: string | null;
  id: string;
  map: StoredMatchMetaMap;
  mode: string;
  region: string;
  season: StoredMatchMetaSeason;
  started_at: string;
  version: string;
}

export interface StoredMatchMetaMap {
  id: string;
  name: string;
}

export interface StoredMatchMetaSeason {
  id: string;
  short: string;
}

export interface StoredMatchStats {
  /**
   * @format int32
   * @min 0
   */
  assists: number;
  character: StoredMatchStatsCharacter;
  damage: StoredMatchStatsDamage;
  /**
   * @format int32
   * @min 0
   */
  deaths: number;
  /**
   * @format int32
   * @min 0
   */
  kills: number;
  /**
   * @format int32
   * @min 0
   */
  level: number;
  name?: string | null;
  puuid: string;
  /** @format int32 */
  score: number;
  shots: StoredMatchStatsShots;
  tag?: string | null;
  team: string;
  /**
   * @format int32
   * @min 0
   */
  tier: number;
}

export interface StoredMatchStatsCharacter {
  id: string;
  name: string;
}

export interface StoredMatchStatsDamage {
  /** @format int32 */
  made: number;
  /** @format int32 */
  received: number;
}

export interface StoredMatchStatsShots {
  /**
   * @format int32
   * @min 0
   */
  body: number;
  /**
   * @format int32
   * @min 0
   */
  head: number;
  /**
   * @format int32
   * @min 0
   */
  leg: number;
}

export interface StoredMatchTeam {
  /**
   * @format int32
   * @min 0
   */
  blue: number;
  /**
   * @format int32
   * @min 0
   */
  red: number;
}

export interface StoredMatchesResponse {
  data: StoredMatch[];
  results: Pagination;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface TierIdNameCombo {
  /** @format int32 */
  id: number;
  name: string;
}

/** Unfiltered v2 leaderboards return metadata and players without a status/data envelope. Player-filtered requests return the v1 status/data player-array envelope. */
export type ValorantLeaderboardV2Response =
  | LeaderboardV2Response
  | LeaderboardV1Response;

/** The v1 path returns the raw featured bundle envelope; the v2 path returns the parsed bundle list envelope. */
export type ValorantStoreFeaturedResponse =
  | StoreFeaturedV1Response
  | StoreFeaturedV2Response;

export interface VersionV1Data {
  branch: string;
  build_date: string;
  build_ver: string;
  last_checked: string;
  region: string;
  /**
   * @format int32
   * @min 0
   */
  version: number;
  version_for_api: string;
}

export interface VersionV1Response {
  data: VersionV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface WebsiteByIdV1Data {
  banner_url?: string | null;
  category: string;
  content?: string | null;
  date: string;
  description?: string | null;
  external_link?: string | null;
  title: string;
  url: string;
}

export interface WebsiteByIdV1Response {
  data: WebsiteByIdV1Data;
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export interface WebsiteV1Data {
  banner_url?: string | null;
  category: string;
  date: string;
  description?: string | null;
  external_link?: string | null;
  id: string;
  title: string;
  url: string;
}

export interface WebsiteV1Response {
  data: WebsiteV1Data[];
  /**
   * @format int32
   * @min 0
   */
  status: number;
}

export type QueryParamsType = Record<string | number, any>;
export type ResponseFormat = keyof Omit<Body, "body" | "bodyUsed">;

export interface FullRequestParams extends Omit<RequestInit, "body"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseFormat;
  /** request body */
  body?: unknown;
  /** base url */
  baseUrl?: string;
  /** request cancellation token */
  cancelToken?: CancelToken;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown> {
  baseUrl?: string;
  baseApiParams?: Omit<RequestParams, "baseUrl" | "cancelToken" | "signal">;
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<RequestParams | void> | RequestParams | void;
  customFetch?: typeof fetch;
}

export interface HttpResponse<D extends unknown, E extends unknown = unknown>
  extends Response {
  data: D;
  error: E;
}

type CancelToken = Symbol | string | number;

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public baseUrl: string = "https://api.henrikdev.xyz";
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private abortControllers = new Map<CancelToken, AbortController>();
  private customFetch = (...fetchParams: Parameters<typeof fetch>) =>
    fetch(...fetchParams);

  private baseApiParams: RequestParams = {
    credentials: "same-origin",
    headers: {},
    redirect: "follow",
    referrerPolicy: "no-referrer",
  };

  constructor(apiConfig: ApiConfig<SecurityDataType> = {}) {
    Object.assign(this, apiConfig);
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected encodeQueryParam(key: string, value: any) {
    const encodedKey = encodeURIComponent(key);
    return `${encodedKey}=${encodeURIComponent(typeof value === "number" ? value : `${value}`)}`;
  }

  protected addQueryParam(query: QueryParamsType, key: string) {
    return this.encodeQueryParam(key, query[key]);
  }

  protected addArrayQueryParam(query: QueryParamsType, key: string) {
    const value = query[key];
    return value.map((v: any) => this.encodeQueryParam(key, v)).join("&");
  }

  protected toQueryString(rawQuery?: QueryParamsType): string {
    const query = rawQuery || {};
    const keys = Object.keys(query).filter(
      (key) => "undefined" !== typeof query[key],
    );
    return keys
      .map((key) =>
        Array.isArray(query[key])
          ? this.addArrayQueryParam(query, key)
          : this.addQueryParam(query, key),
      )
      .join("&");
  }

  protected addQueryParams(rawQuery?: QueryParamsType): string {
    const queryString = this.toQueryString(rawQuery);
    return queryString ? `?${queryString}` : "";
  }

  private contentFormatters: Record<ContentType, (input: any) => any> = {
    [ContentType.Json]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.JsonApi]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.Text]: (input: any) =>
      input !== null && typeof input !== "string"
        ? JSON.stringify(input)
        : input,
    [ContentType.FormData]: (input: any) => {
      if (input instanceof FormData) {
        return input;
      }

      return Object.keys(input || {}).reduce((formData, key) => {
        const property = input[key];
        formData.append(
          key,
          property instanceof Blob
            ? property
            : typeof property === "object" && property !== null
              ? JSON.stringify(property)
              : `${property}`,
        );
        return formData;
      }, new FormData());
    },
    [ContentType.UrlEncoded]: (input: any) => this.toQueryString(input),
  };

  protected mergeRequestParams(
    params1: RequestParams,
    params2?: RequestParams,
  ): RequestParams {
    return {
      ...this.baseApiParams,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...(this.baseApiParams.headers || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected createAbortSignal = (
    cancelToken: CancelToken,
  ): AbortSignal | undefined => {
    if (this.abortControllers.has(cancelToken)) {
      const abortController = this.abortControllers.get(cancelToken);
      if (abortController) {
        return abortController.signal;
      }
      return void 0;
    }

    const abortController = new AbortController();
    this.abortControllers.set(cancelToken, abortController);
    return abortController.signal;
  };

  public abortRequest = (cancelToken: CancelToken) => {
    const abortController = this.abortControllers.get(cancelToken);

    if (abortController) {
      abortController.abort();
      this.abortControllers.delete(cancelToken);
    }
  };

  public request = async <T = any, E = any>({
    body,
    secure,
    path,
    type,
    query,
    format,
    baseUrl,
    cancelToken,
    ...params
  }: FullRequestParams): Promise<HttpResponse<T, E>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.baseApiParams.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const queryString = query && this.toQueryString(query);
    const payloadFormatter = this.contentFormatters[type || ContentType.Json];
    const responseFormat = format || requestParams.format;

    return this.customFetch(
      `${baseUrl || this.baseUrl || ""}${path}${queryString ? `?${queryString}` : ""}`,
      {
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type && type !== ContentType.FormData
            ? { "Content-Type": type }
            : {}),
        },
        signal:
          (cancelToken
            ? this.createAbortSignal(cancelToken)
            : requestParams.signal) || null,
        body:
          typeof body === "undefined" || body === null
            ? null
            : payloadFormatter(body),
      },
    ).then(async (response) => {
      const r = response as HttpResponse<T, E>;
      r.data = null as unknown as T;
      r.error = null as unknown as E;

      const data = !responseFormat
        ? r
        : await response[responseFormat]()
            .then((data) => {
              if (r.ok) {
                r.data = data;
              } else {
                r.error = data;
              }
              return r;
            })
            .catch((e) => {
              r.error = e;
              return r;
            });

      if (cancelToken) {
        this.abortControllers.delete(cancelToken);
      }

      if (!response.ok) throw data;
      return data;
    });
  };
}

/**
 * @title HenrikDev API
 * @version 4.6.0
 * @license
 * @baseUrl https://api.henrikdev.xyz
 */
export class Api<SecurityDataType extends unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  valorant = {
    /**
     * No description
     *
     * @tags valorant
     * @name GetAccountV1
     * @summary Get account (v1)
     * @request GET:/valorant/v1/account/{name}/{tag}
     * @secure
     * @response `200` `AccountV1Response` Account data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getAccountV1: (
      name: string,
      tag: string,
      query?: {
        /** Bypass cache and refresh (optional) */
        force?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<AccountV1Response, SendError>({
        path: `/valorant/v1/account/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetAccountByIdV1
     * @summary Get account by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/account/{puuid}
     * @secure
     * @response `200` `AccountV1Response` Account data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getAccountByIdV1: (
      puuid: string,
      query?: {
        /** Bypass cache and refresh (optional) */
        force?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<AccountV1Response, SendError>({
        path: `/valorant/v1/by-puuid/account/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetAccountV2
     * @summary Get account (v2)
     * @request GET:/valorant/v2/account/{name}/{tag}
     * @secure
     * @response `200` `AccountV2Response` Account data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getAccountV2: (
      name: string,
      tag: string,
      query?: {
        /** Bypass cache and refresh (optional) */
        force?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<AccountV2Response, SendError>({
        path: `/valorant/v2/account/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetAccountByIdV2
     * @summary Get account by PUUID (v2)
     * @request GET:/valorant/v2/by-puuid/account/{puuid}
     * @secure
     * @response `200` `AccountV2Response` Account data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getAccountByIdV2: (
      puuid: string,
      query?: {
        /** Bypass cache and refresh (optional) */
        force?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<AccountV2Response, SendError>({
        path: `/valorant/v2/by-puuid/account/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetAccoladesByName
     * @summary Get player accolades by name (v1)
     * @request GET:/valorant/v1/accolades/{affinity}/{platform}/{name}/{tag}
     * @secure
     * @response `200` `AccoladesV1Response` Accolades retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getAccoladesByName: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<AccoladesV1Response, SendError>({
        path: `/valorant/v1/accolades/${affinity}/${platform}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetAccoladesById
     * @summary Get player accolades by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/accolades/{affinity}/{platform}/{puuid}
     * @secure
     * @response `200` `AccoladesV1Response` Accolades retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getAccoladesById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<AccoladesV1Response, SendError>({
        path: `/valorant/v1/by-puuid/accolades/${affinity}/${platform}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Modules are null when not included by Riot; use the single-agent endpoint for modules. Unknown metadata names and omitted levels are null. Short and long levels retain Riot's source semantics.
     *
     * @tags valorant
     * @name GetMasteryByName
     * @summary Get all agent mastery by name (v1)
     * @request GET:/valorant/v1/agent-mastery/{affinity}/{platform}/{name}/{tag}
     * @secure
     * @response `200` `AgentMasteryV1Response` Mastery retrieved successfully
     * @response `400` `SendError` Invalid region, platform or UUID
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Unable to fetch or parse mastery
     */
    getMasteryByName: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<AgentMasteryV1Response, SendError>({
        path: `/valorant/v1/agent-mastery/${affinity}/${platform}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Modules are null when not included by Riot; use the single-agent endpoint for modules. Unknown metadata names and omitted levels are null. Short and long levels retain Riot's source semantics.
     *
     * @tags valorant
     * @name GetMasteryById
     * @summary Get all agent mastery by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/agent-mastery/{affinity}/{platform}/{puuid}
     * @secure
     * @response `200` `AgentMasteryV1Response` Mastery retrieved successfully
     * @response `400` `SendError` Invalid region, platform or UUID
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Unable to fetch or parse mastery
     */
    getMasteryById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<AgentMasteryV1Response, SendError>({
        path: `/valorant/v1/by-puuid/agent-mastery/${affinity}/${platform}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Includes numeric modules when returned by Riot. Unknown metadata names and omitted levels are null. Short and long levels retain Riot's source semantics.
     *
     * @tags valorant
     * @name GetMasteryAgentByName
     * @summary Get agent mastery by name (v1)
     * @request GET:/valorant/v1/agent-mastery/{affinity}/{platform}/{name}/{tag}/{agent_id}
     * @secure
     * @response `200` `AgentMasteryV1DetailResponse` Mastery retrieved successfully
     * @response `400` `SendError` Invalid region, platform, UUID or unknown agent
     * @response `404` `SendError` Account or agent mastery not found
     * @response `500` `SendError` Unable to fetch or parse mastery
     */
    getMasteryAgentByName: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      agentId: string,
      params: RequestParams = {},
    ) =>
      this.http.request<AgentMasteryV1DetailResponse, SendError>({
        path: `/valorant/v1/agent-mastery/${affinity}/${platform}/${name}/${tag}/${agentId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Includes numeric modules when returned by Riot. Unknown metadata names and omitted levels are null. Short and long levels retain Riot's source semantics.
     *
     * @tags valorant
     * @name GetMasteryAgentById
     * @summary Get agent mastery by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/agent-mastery/{affinity}/{platform}/{puuid}/{agent_id}
     * @secure
     * @response `200` `AgentMasteryV1DetailResponse` Mastery retrieved successfully
     * @response `400` `SendError` Invalid region, platform, UUID or unknown agent
     * @response `404` `SendError` Account or agent mastery not found
     * @response `500` `SendError` Unable to fetch or parse mastery
     */
    getMasteryAgentById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      agentId: string,
      params: RequestParams = {},
    ) =>
      this.http.request<AgentMasteryV1DetailResponse, SendError>({
        path: `/valorant/v1/by-puuid/agent-mastery/${affinity}/${platform}/${puuid}/${agentId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrV1ByName
     * @summary Get MMR by name (v1)
     * @request GET:/valorant/v1/mmr/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `MMRV1Response` MMR data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrV1ByName: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRV1Response, SendError>({
        path: `/valorant/v1/mmr/${affinity}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrV1ById
     * @summary Get MMR by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/mmr/{affinity}/{puuid}
     * @secure
     * @response `200` `MMRV1Response` MMR data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrV1ById: (
      affinity: ValorantAffinity,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRV1Response, SendError>({
        path: `/valorant/v1/by-puuid/mmr/${affinity}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrV2ByName
     * @summary Get MMR by name (v2)
     * @request GET:/valorant/v2/mmr/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `MMRV2Response` MMR data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrV2ByName: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRV2Response, SendError>({
        path: `/valorant/v2/mmr/${affinity}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrV2ById
     * @summary Get MMR by PUUID (v2)
     * @request GET:/valorant/v2/by-puuid/mmr/{affinity}/{puuid}
     * @secure
     * @response `200` `MMRV2Response` MMR data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrV2ById: (
      affinity: ValorantAffinity,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRV2Response, SendError>({
        path: `/valorant/v2/by-puuid/mmr/${affinity}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrV3ByName
     * @summary Get MMR by name (v3)
     * @request GET:/valorant/v3/mmr/{affinity}/{platform}/{name}/{tag}
     * @secure
     * @response `200` `MMRV3Response` MMR data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrV3ByName: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRV3Response, SendError>({
        path: `/valorant/v3/mmr/${affinity}/${platform}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrV3ById
     * @summary Get MMR by PUUID (v3)
     * @request GET:/valorant/v3/by-puuid/mmr/{affinity}/{platform}/{puuid}
     * @secure
     * @response `200` `MMRV3Response` MMR data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrV3ById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRV3Response, SendError>({
        path: `/valorant/v3/by-puuid/mmr/${affinity}/${platform}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrHistoryByName
     * @summary Get MMR history by name (v1)
     * @request GET:/valorant/v1/mmr-history/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `MMRHistoryV1Response` MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrHistoryByName: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRHistoryV1Response, SendError>({
        path: `/valorant/v1/mmr-history/${affinity}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrHistoryById
     * @summary Get MMR history by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/mmr-history/{affinity}/{puuid}
     * @secure
     * @response `200` `MMRHistoryV1Response` MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrHistoryById: (
      affinity: ValorantAffinity,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRHistoryV1Response, SendError>({
        path: `/valorant/v1/by-puuid/mmr-history/${affinity}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrHistoryV2ByName
     * @summary Get MMR history by name (v2)
     * @request GET:/valorant/v2/mmr-history/{affinity}/{platform}/{name}/{tag}
     * @secure
     * @response `200` `MMRHistoryV2Response` MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrHistoryV2ByName: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRHistoryV2Response, SendError>({
        path: `/valorant/v2/mmr-history/${affinity}/${platform}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMmrHistoryV2ById
     * @summary Get MMR history by PUUID (v2)
     * @request GET:/valorant/v2/by-puuid/mmr-history/{affinity}/{platform}/{puuid}
     * @secure
     * @response `200` `MMRHistoryV2Response` MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMmrHistoryV2ById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MMRHistoryV2Response, SendError>({
        path: `/valorant/v2/by-puuid/mmr-history/${affinity}/${platform}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMatchesV3ByName
     * @summary Get matches by name (v3)
     * @request GET:/valorant/v3/matches/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `MatchesV3ListResponse` Match history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMatchesV3ByName: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      query?: {
        /** Current catalog queue ID or legacy mode name; must resolve to the same queue when queue is also supplied. */
        mode?: string;
        /** Validated alias of mode; current catalog queue IDs and legacy mode names are accepted. */
        queue?: string;
        /** Map display name, matched case-insensitively. */
        map?: string;
        /**
         * Positive integer result count; values above 10 are capped at 10.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 5
         */
        size?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<MatchesV3ListResponse, SendError>({
        path: `/valorant/v3/matches/${affinity}/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMatchesV3ById
     * @summary Get matches by PUUID (v3)
     * @request GET:/valorant/v3/by-puuid/matches/{affinity}/{puuid}
     * @secure
     * @response `200` `MatchesV3ListResponse` Match history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMatchesV3ById: (
      affinity: ValorantAffinity,
      puuid: string,
      query?: {
        /** Current catalog queue ID or legacy mode name; must resolve to the same queue when queue is also supplied. */
        mode?: string;
        /** Validated alias of mode; current catalog queue IDs and legacy mode names are accepted. */
        queue?: string;
        /** Map display name, matched case-insensitively. */
        map?: string;
        /**
         * Positive integer result count; values above 10 are capped at 10.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 5
         */
        size?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<MatchesV3ListResponse, SendError>({
        path: `/valorant/v3/by-puuid/matches/${affinity}/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMatchesV4ByName
     * @summary Get matches by name (v4)
     * @request GET:/valorant/v4/matches/{affinity}/{platform}/{name}/{tag}
     * @secure
     * @response `200` `MatchesV4HistoryResponse` Match history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMatchesV4ByName: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      query?: {
        /** Current catalog queue ID or legacy mode name; must resolve to the same queue when queue is also supplied. */
        mode?: string;
        /** Validated alias of mode; current catalog queue IDs and legacy mode names are accepted. */
        queue?: string;
        /** Map display name, matched case-insensitively. */
        map?: string;
        /**
         * Positive integer result count; values above 10 are capped at 10.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 5
         */
        size?: number;
        /**
         * Zero-based offset; start plus capped size must fit a signed 32-bit integer.
         * @format int32
         * @min 0
         * @max 2147483646
         * @default 0
         */
        start?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<MatchesV4HistoryResponse, SendError>({
        path: `/valorant/v4/matches/${affinity}/${platform}/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetMatchesV4ById
     * @summary Get matches by PUUID (v4)
     * @request GET:/valorant/v4/by-puuid/matches/{affinity}/{platform}/{puuid}
     * @secure
     * @response `200` `MatchesV4HistoryResponse` Match history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    getMatchesV4ById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      query?: {
        /** Current catalog queue ID or legacy mode name; must resolve to the same queue when queue is also supplied. */
        mode?: string;
        /** Validated alias of mode; current catalog queue IDs and legacy mode names are accepted. */
        queue?: string;
        /** Map display name, matched case-insensitively. */
        map?: string;
        /**
         * Positive integer result count; values above 10 are capped at 10.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 5
         */
        size?: number;
        /**
         * Zero-based offset; start plus capped size must fit a signed 32-bit integer.
         * @format int32
         * @min 0
         * @max 2147483646
         * @default 0
         */
        start?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<MatchesV4HistoryResponse, SendError>({
        path: `/valorant/v4/by-puuid/matches/${affinity}/${platform}/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name MatchV2
     * @summary Get match details (v2)
     * @request GET:/valorant/v2/match/{match_id}
     * @secure
     * @response `200` `MatchesV2Response` Match details retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Match not found
     * @response `500` `SendError` Internal Server Error
     */
    matchV2: (matchId: string, params: RequestParams = {}) =>
      this.http.request<MatchesV2Response, SendError>({
        path: `/valorant/v2/match/${matchId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name MatchV4
     * @summary Get match details (v4)
     * @request GET:/valorant/v4/match/{affinity}/{match_id}
     * @secure
     * @response `200` `MatchesV4Response` Match details retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Match not found
     * @response `500` `SendError` Internal Server Error
     */
    matchV4: (
      affinity: ValorantAffinity,
      matchId: string,
      params: RequestParams = {},
    ) =>
      this.http.request<MatchesV4Response, SendError>({
        path: `/valorant/v4/match/${affinity}/${matchId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name LeaderboardV1
     * @summary Get leaderboard (v1)
     * @request GET:/valorant/v1/leaderboard/{affinity}
     * @secure
     * @response `200` `LeaderboardV1Response` Leaderboard player array retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Leaderboard not found
     * @response `500` `SendError` Internal Server Error
     */
    leaderboardV1: (
      affinity: ValorantAffinity,
      query?: {
        /** Short season ID, such as e9a1; omission selects the current season */
        season?: string;
        /** Player name to search for (optional) */
        name?: string;
        /** Player tag to search for (optional) */
        tag?: string;
        /**
         * Player UUID to search for
         * @format uuid
         */
        puuid?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<LeaderboardV1Response, SendError>({
        path: `/valorant/v1/leaderboard/${affinity}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name LeaderboardV2
     * @summary Get leaderboard (v2)
     * @request GET:/valorant/v2/leaderboard/{affinity}
     * @secure
     * @response `200` `ValorantLeaderboardV2Response` Unfiltered leaderboard metadata or a filtered status/data player array
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Leaderboard not found
     * @response `500` `SendError` Internal Server Error
     */
    leaderboardV2: (
      affinity: ValorantAffinity,
      query?: {
        /** Short season ID, such as e9a1; omission selects the current season */
        season?: string;
        /** Player name to search for (optional) */
        name?: string;
        /** Player tag to search for (optional) */
        tag?: string;
        /** Player UUID to search for (optional) */
        puuid?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<ValorantLeaderboardV2Response, SendError>({
        path: `/valorant/v2/leaderboard/${affinity}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name LeaderboardV3
     * @summary Get leaderboard (v3)
     * @request GET:/valorant/v3/leaderboard/{affinity}/{platform}
     * @secure
     * @response `200` `LeaderboardV3Response` Leaderboard retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Leaderboard not found
     * @response `500` `SendError` Internal Server Error
     */
    leaderboardV3: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      query?: {
        /**
         * Positive one-based page; supplying page requires size. Only ASCII decimal digits are accepted.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
        /**
         * Positive integer result count; only ASCII decimal digits are accepted.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1000
         */
        size?: number;
        /** Short season ID, such as e9a1; mutually exclusive with season_id. Omit both for the current season. */
        season_short?: string;
        /**
         * Season UUID; mutually exclusive with season_short.
         * @format uuid
         */
        season_id?: string;
        /** Player name to search for. */
        name?: string;
        /** Player tag to search for. */
        tag?: string;
        /**
         * Player UUID to search for.
         * @format uuid
         */
        puuid?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<LeaderboardV3Response, SendError>({
        path: `/valorant/v3/leaderboard/${affinity}/${platform}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name PremierSearch
     * @summary Search Premier teams (v1)
     * @request GET:/valorant/v1/premier/search
     * @secure
     * @response `200` `PremierSearchResponse` Premier team search results retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` No teams found
     * @response `500` `SendError` Internal Server Error
     */
    premierSearch: (
      query?: {
        /** Team name to search for (optional) */
        name?: string;
        /** Team tag to search for (optional) */
        tag?: string;
        /**
         * Team UUID to search for; cannot be combined with name or tag
         * @format uuid
         */
        id?: string;
        /** Premier season id (optional) */
        season?: string;
        /** Current upstream Premier conference key; case-insensitive; not a fixed enum */
        conference?: string;
        /**
         * Division filter; integer from 1 through 21
         * @format int32
         */
        division?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<PremierSearchResponse, SendError>({
        path: `/valorant/v1/premier/search`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Conference and division filters are path segments on the registered routes /valorant/v1/premier/leaderboard/{affinity}/{conference} and /valorant/v1/premier/leaderboard/{affinity}/{conference}/{division}, not query parameters. Conference keys come from the current upstream catalog and are case-insensitive; division is an integer from 1 through 21. Use lowercase affinity for persisted team matching.
     *
     * @tags valorant
     * @name PremierLeaderboard
     * @summary Get Premier leaderboard (v1)
     * @request GET:/valorant/v1/premier/leaderboard/{affinity}
     * @secure
     * @response `200` `PremierSearchResponse` Premier leaderboard retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Leaderboard not found
     * @response `500` `SendError` Internal Server Error
     */
    premierLeaderboard: (
      affinity: ValorantAffinity,
      query?: {
        /** Premier season id (optional) */
        season?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<PremierSearchResponse, SendError>({
        path: `/valorant/v1/premier/leaderboard/${affinity}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name PremierByName
     * @summary Get Premier team by name (v1)
     * @request GET:/valorant/v1/premier/{name}/{tag}
     * @secure
     * @response `200` `PremierTeamV1Response` Premier team data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Team not found
     * @response `409` `SendError` Multiple teams match this name and tag
     * @response `500` `SendError` Internal Server Error
     */
    premierByName: (
      name: string,
      tag: string,
      query?: {
        /** Premier season id (optional) */
        season?: string;
        /** Region/affinity for fallback resolution; validation is case-insensitive, but use lowercase for persisted team matching */
        affinity?: ValorantAffinity;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamV1Response, SendError>({
        path: `/valorant/v1/premier/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name PremierById
     * @summary Get Premier team by ID (v1)
     * @request GET:/valorant/v1/premier/{id}
     * @secure
     * @response `200` `PremierTeamV1Response` Premier team data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Team not found
     * @response `500` `SendError` Internal Server Error
     */
    premierById: (
      id: string,
      query?: {
        /** Premier season id (optional) */
        season?: string;
        /** Region/affinity for fallback resolution; validation is case-insensitive, but use lowercase for persisted team matching */
        affinity?: ValorantAffinity;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamV1Response, SendError>({
        path: `/valorant/v1/premier/${id}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Fetches directly from Riot without caching. Includes the current season and season summaries, member roles and join dates. Season names are resolved from cached metadata and are null when unavailable. The seasons list may also include the current season and is sorted by ID, not chronologically. Dates are UTC RFC 3339. Leaderboard ranks and match history are not included.
     *
     * @tags valorant
     * @name PremierByIdV2
     * @summary Get live Premier team by ID (v2)
     * @request GET:/valorant/v2/premier/teams/{affinity}/{id}
     * @secure
     * @response `200` `PremierTeamV2Response` Premier team retrieved successfully
     * @response `400` `SendError` Invalid region or UUID
     * @response `404` `SendError` Team not found
     * @response `500` `SendError` Failed to fetch or parse Riot data
     */
    premierByIdV2: (
      affinity: ValorantAffinity,
      id: string,
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamV2Response, SendError>({
        path: `/valorant/v2/premier/teams/${affinity}/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Resolves distinct candidate team IDs from the existing team index, then verifies their current name, tag and affinity against Riot without roster caching. Teams absent from the index cannot be discovered by name. At most 25 candidates are checked, with at most four concurrent roster fetches and a ten-second deadline covering index lookup and Riot verification. More than 25 candidates, an expired deadline or a non-404 upstream failure returns 500 rather than a partial result. Stale Riot 404 candidates are skipped. A unique result or 404 requires complete candidate exhaustion; two verified live matches return 409. Returns the same response as team lookup by ID; the seasons list may include the current season.
     *
     * @tags valorant
     * @name PremierByNameV2
     * @summary Get live Premier team by team name (v2)
     * @request GET:/valorant/v2/premier/teams/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `PremierTeamV2Response` Premier team retrieved successfully
     * @response `400` `SendError` Invalid region or empty name/tag
     * @response `404` `SendError` No matching team found
     * @response `409` `SendError` Multiple teams match; use team ID lookup
     * @response `500` `SendError` Failed to resolve the team or fetch Riot data
     */
    premierByNameV2: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamV2Response, SendError>({
        path: `/valorant/v2/premier/teams/${affinity}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Fetches the player's current roster directly from Riot without caching, using the same response as team lookup v2. Includes the current season, season summaries and member roles. The seasons list may also include the current season and is sorted by ID, not chronologically. Dates are UTC RFC 3339. A player without a roster returns 404.
     *
     * @tags valorant
     * @name PremierByPuuid
     * @summary Get live Premier team by player PUUID (v2)
     * @request GET:/valorant/v2/premier/players/{affinity}/{puuid}
     * @secure
     * @response `200` `PremierTeamV2Response` Player's Premier team retrieved successfully
     * @response `400` `SendError` Invalid region or UUID
     * @response `404` `SendError` Player has no Premier team
     * @response `500` `SendError` Failed to fetch or parse Riot data
     */
    premierByPuuid: (
      affinity: ValorantAffinity,
      puuid: string,
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamV2Response, SendError>({
        path: `/valorant/v2/premier/players/${affinity}/${puuid}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Resolves the player's Riot ID to a PUUID using a live alias lookup, then fetches their current Premier roster without caching. Returns the same response as team lookup by ID.
     *
     * @tags valorant
     * @name PremierByPlayerName
     * @summary Get live Premier team by player Riot ID (v2)
     * @request GET:/valorant/v2/premier/players/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `PremierTeamV2Response` Player's Premier team retrieved successfully
     * @response `400` `SendError` Invalid region or empty name/tag
     * @response `404` `SendError` Player not found or has no Premier team
     * @response `500` `SendError` Failed to resolve the player or fetch Riot data
     */
    premierByPlayerName: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamV2Response, SendError>({
        path: `/valorant/v2/premier/players/${affinity}/${name}/${tag}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name PremierByNameHistory
     * @summary Get Premier team history by name (v1)
     * @request GET:/valorant/v1/premier/{name}/{tag}/history
     * @secure
     * @response `200` `PremierTeamHistoryV1Response` Premier team history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Team not found
     * @response `500` `SendError` Internal Server Error
     */
    premierByNameHistory: (
      name: string,
      tag: string,
      query?: {
        /** Premier season id (optional) */
        season?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamHistoryV1Response, SendError>({
        path: `/valorant/v1/premier/${name}/${tag}/history`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name PremierByIdHistory
     * @summary Get Premier team history by ID (v1)
     * @request GET:/valorant/v1/premier/{id}/history
     * @secure
     * @response `200` `PremierTeamHistoryV1Response` Premier team history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Team not found
     * @response `500` `SendError` Internal Server Error
     */
    premierByIdHistory: (
      id: string,
      query?: {
        /** Premier season id (optional) */
        season?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<PremierTeamHistoryV1Response, SendError>({
        path: `/valorant/v1/premier/${id}/history`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsSchedulesV1
     * @summary Get esports schedule (v1)
     * @request GET:/valorant/v1/esports/schedule
     * @secure
     * @response `200` `EsportsV1Response` Esports schedule retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Schedule not found
     * @response `500` `SendError` Internal Server Error
     */
    esportsSchedulesV1: (
      query?: {
        region?: string | null;
        league?: string | null;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<EsportsV1Response, SendError>({
        path: `/valorant/v1/esports/schedule`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsEventsV2
     * @summary Get VLR esports events (v2)
     * @request GET:/valorant/v2/esports/vlr/events
     * @secure
     * @response `200` `EsportsV2EventsResponse` Esports events retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsEventsV2: (
      query?: {
        /** VLR esports region filter. Values are case-sensitive; omission selects all regions. */
        region?: EsportsV2Region;
        /** @default "upcoming" */
        type?: EsportsV2EventType;
        /**
         * @format int32
         * @min 0
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<EsportsV2EventsResponse, SendError>({
        path: `/valorant/v2/esports/vlr/events`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsEventV2
     * @summary Get VLR event matches (v2)
     * @request GET:/valorant/v2/esports/vlr/events/{event_id}/matches
     * @secure
     * @response `200` `EsportsV2EventResponse` Esports event matches retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsEventV2: (eventId: number, params: RequestParams = {}) =>
      this.http.request<EsportsV2EventResponse, SendError>({
        path: `/valorant/v2/esports/vlr/events/${eventId}/matches`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsMatchV2
     * @summary Get VLR match details (v2)
     * @request GET:/valorant/v2/esports/vlr/matches/{match_id}
     * @secure
     * @response `200` `EsportsV2MatchesResponse` Esports match details retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsMatchV2: (matchId: number, params: RequestParams = {}) =>
      this.http.request<EsportsV2MatchesResponse, SendError>({
        path: `/valorant/v2/esports/vlr/matches/${matchId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsTeamV2
     * @summary Get VLR team (v2)
     * @request GET:/valorant/v2/esports/vlr/teams/{team_id}
     * @secure
     * @response `200` `EsportsV2TeamResponse` Esports team profile retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsTeamV2: (teamId: number, params: RequestParams = {}) =>
      this.http.request<EsportsV2TeamResponse, SendError>({
        path: `/valorant/v2/esports/vlr/teams/${teamId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsTeamMatchesV2
     * @summary Get VLR team matches (v2)
     * @request GET:/valorant/v2/esports/vlr/teams/{team_id}/matches
     * @secure
     * @response `200` `EsportsV2TeamMatchListResponse` Esports team matches retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsTeamMatchesV2: (
      teamId: number,
      query?: {
        /**
         * @format int32
         * @min 0
         * @default 1
         */
        page?: number | null;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<EsportsV2TeamMatchListResponse, SendError>({
        path: `/valorant/v2/esports/vlr/teams/${teamId}/matches`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsTeamTransactionsV2
     * @summary Get VLR team transactions (v2)
     * @request GET:/valorant/v2/esports/vlr/teams/{team_id}/transactions
     * @secure
     * @response `200` `EsportsV2TeamTransactionsResponse` Esports team transactions retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsTeamTransactionsV2: (teamId: number, params: RequestParams = {}) =>
      this.http.request<EsportsV2TeamTransactionsResponse, SendError>({
        path: `/valorant/v2/esports/vlr/teams/${teamId}/transactions`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsPlayerV2
     * @summary Get VLR player (v2)
     * @request GET:/valorant/v2/esports/vlr/players/{player_id}
     * @secure
     * @response `200` `EsportsV2PlayerResponse` Esports player profile retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsPlayerV2: (
      player: number,
      playerId: string,
      query?: {
        /** @default "90d" */
        timespan?: EsportsV2PlayerTimespan;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<EsportsV2PlayerResponse, SendError>({
        path: `/valorant/v2/esports/vlr/players/${playerId}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name EsportsPlayerMatchesV2
     * @summary Get VLR player matches (v2)
     * @request GET:/valorant/v2/esports/vlr/players/{player}/matches
     * @secure
     * @response `200` `EsportsV2PlayerMatchesResponse` Esports player matches retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `500` `SendError` Internal Server Error
     */
    esportsPlayerMatchesV2: (
      player: number,
      query?: {
        /**
         * @format int32
         * @min 0
         * @default 1
         */
        page?: number | null;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<EsportsV2PlayerMatchesResponse, SendError>({
        path: `/valorant/v2/esports/vlr/players/${player}/matches`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoredMatches
     * @summary Get stored matches by name (v1)
     * @request GET:/valorant/v1/stored-matches/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `StoredMatchesResponse` Stored match history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    storedMatches: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      query?: {
        /** Current catalog queue ID or legacy mode name; must resolve to the same queue when queue is also supplied. */
        mode?: string;
        /** Validated alias of mode; current catalog queue IDs and legacy mode names are accepted. */
        queue?: string;
        /** Map display name, matched case-insensitively. */
        map?: string;
        /**
         * Positive integer result count. Omit for unlimited results.
         * @format int32
         * @min 1
         * @max 2147483647
         */
        size?: number;
        /**
         * One-based page. Supplying page requires size.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StoredMatchesResponse, SendError>({
        path: `/valorant/v1/stored-matches/${affinity}/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoredMatchesById
     * @summary Get stored matches by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/stored-matches/{affinity}/{puuid}
     * @secure
     * @response `200` `StoredMatchesResponse` Stored match history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    storedMatchesById: (
      affinity: ValorantAffinity,
      puuid: string,
      query?: {
        /** Current catalog queue ID or legacy mode name; must resolve to the same queue when queue is also supplied. */
        mode?: string;
        /** Validated alias of mode; current catalog queue IDs and legacy mode names are accepted. */
        queue?: string;
        /** Map display name, matched case-insensitively. */
        map?: string;
        /**
         * Positive integer result count. Omit for unlimited results.
         * @format int32
         * @min 1
         * @max 2147483647
         */
        size?: number;
        /**
         * One-based page. Supplying page requires size.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StoredMatchesResponse, SendError>({
        path: `/valorant/v1/by-puuid/stored-matches/${affinity}/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoredMmrHistory
     * @summary Get stored MMR history by name (v1)
     * @request GET:/valorant/v1/stored-mmr-history/{affinity}/{name}/{tag}
     * @secure
     * @response `200` `StoredMMRResponse` Stored MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    storedMmrHistory: (
      affinity: ValorantAffinity,
      name: string,
      tag: string,
      query?: {
        /**
         * Positive integer result count. Omit for unlimited results.
         * @format int32
         * @min 1
         * @max 2147483647
         */
        size?: number;
        /**
         * One-based page. Supplying page requires size.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StoredMMRResponse, SendError>({
        path: `/valorant/v1/stored-mmr-history/${affinity}/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoredMmrHistoryById
     * @summary Get stored MMR history by PUUID (v1)
     * @request GET:/valorant/v1/by-puuid/stored-mmr-history/{affinity}/{puuid}
     * @secure
     * @response `200` `StoredMMRResponse` Stored MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    storedMmrHistoryById: (
      affinity: ValorantAffinity,
      puuid: string,
      query?: {
        /**
         * Positive integer result count. Omit for unlimited results.
         * @format int32
         * @min 1
         * @max 2147483647
         */
        size?: number;
        /**
         * One-based page. Supplying page requires size.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StoredMMRResponse, SendError>({
        path: `/valorant/v1/by-puuid/stored-mmr-history/${affinity}/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoredMmrHistoryV2
     * @summary Get stored MMR history by name (v2)
     * @request GET:/valorant/v2/stored-mmr-history/{affinity}/{platform}/{name}/{tag}
     * @secure
     * @response `200` `StoredMMRV2Response` Stored MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    storedMmrHistoryV2: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      name: string,
      tag: string,
      query?: {
        /**
         * Positive integer result count. Omit for unlimited results.
         * @format int32
         * @min 1
         * @max 2147483647
         */
        size?: number;
        /**
         * One-based page. Supplying page requires size.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StoredMMRV2Response, SendError>({
        path: `/valorant/v2/stored-mmr-history/${affinity}/${platform}/${name}/${tag}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoredMmrHistoryV2ById
     * @summary Get stored MMR history by PUUID (v2)
     * @request GET:/valorant/v2/by-puuid/stored-mmr-history/{affinity}/{platform}/{puuid}
     * @secure
     * @response `200` `StoredMMRV2Response` Stored MMR history retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Account not found
     * @response `500` `SendError` Internal Server Error
     */
    storedMmrHistoryV2ById: (
      affinity: ValorantAffinity,
      platform: ValorantPlatform,
      puuid: string,
      query?: {
        /**
         * Positive integer result count. Omit for unlimited results.
         * @format int32
         * @min 1
         * @max 2147483647
         */
        size?: number;
        /**
         * One-based page. Supplying page requires size.
         * @format int32
         * @min 1
         * @max 2147483647
         * @default 1
         */
        page?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StoredMMRV2Response, SendError>({
        path: `/valorant/v2/by-puuid/stored-mmr-history/${affinity}/${platform}/${puuid}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name GetContentV1
     * @summary Get content (v1)
     * @request GET:/valorant/v1/content
     * @secure
     * @response `200` `ContentV1Response` Content retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Content not found
     * @response `500` `SendError` Internal Server Error
     */
    getContentV1: (
      query?: {
        /**
         * Content locale; case-insensitive. Omission selects en-US.
         * @default "en-US"
         */
        locale?: ValorantContentLocale;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<ContentV1Response, SendError>({
        path: `/valorant/v1/content`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name StoreFeatured
     * @summary Get featured store items
     * @request GET:/valorant/{version}/store-featured
     * @secure
     * @response `200` `ValorantStoreFeaturedResponse` Featured store envelope selected by version
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Store data not found
     * @response `500` `SendError` Internal Server Error
     */
    storeFeatured: (
      version: ValorantStoreVersion,
      params: RequestParams = {},
    ) =>
      this.http.request<ValorantStoreFeaturedResponse, SendError>({
        path: `/valorant/${version}/store-featured`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Removed by Riot. This endpoint unconditionally returns 404 with RiotImplementationRemoved.
     *
     * @tags valorant
     * @name StoreOffers
     * @summary Get store offers
     * @request GET:/valorant/{version}/store-offers
     * @secure
     * @response `404` `SendError` Riot implementation removed
     */
    storeOffers: (version: ValorantStoreVersion, params: RequestParams = {}) =>
      this.http.request<any, SendError>({
        path: `/valorant/${version}/store-offers`,
        method: "GET",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name Crosshair
     * @summary Generate crosshair image (v1)
     * @request GET:/valorant/v1/crosshair/generate
     * @secure
     * @response `200` `void` Crosshair image generated successfully
     * @response `400` `SendError` Bad Request
     * @response `401` `SendError` Upstream unauthorized
     * @response `403` `SendError` Upstream forbidden
     * @response `404` `SendError` Upstream crosshair not found
     * @response `500` `SendError` Internal Server Error
     */
    crosshair: (
      query: {
        /** Required crosshair code */
        id: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<void, SendError>({
        path: `/valorant/v1/crosshair/generate`,
        method: "GET",
        query: query,
        secure: true,
        format: "blob",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name Status
     * @summary Get status (v1)
     * @request GET:/valorant/v1/status/{affinity}
     * @secure
     * @response `200` `StatusV1` Status retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Region not found
     * @response `500` `SendError` Internal Server Error
     */
    status: (affinity: ValorantAffinity, params: RequestParams = {}) =>
      this.http.request<StatusV1, SendError>({
        path: `/valorant/v1/status/${affinity}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name QueueStatus
     * @summary Get queue status (v1)
     * @request GET:/valorant/v1/queue-status/{affinity}
     * @secure
     * @response `200` `QueueStatusV1` Queue status retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Region not found
     * @response `500` `SendError` Internal Server Error
     */
    queueStatus: (affinity: ValorantAffinity, params: RequestParams = {}) =>
      this.http.request<QueueStatusV1, SendError>({
        path: `/valorant/v1/queue-status/${affinity}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name Version
     * @summary Get game version (v1)
     * @request GET:/valorant/v1/version/{affinity}
     * @secure
     * @response `200` `VersionV1Response` Version data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Region not found
     * @response `500` `SendError` Internal Server Error
     */
    version: (affinity: ValorantAffinity, params: RequestParams = {}) =>
      this.http.request<VersionV1Response, SendError>({
        path: `/valorant/v1/version/${affinity}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags valorant
     * @name Website
     * @summary Get website content (v1)
     * @request GET:/valorant/v1/website/{country_code}
     * @secure
     * @response `200` `WebsiteV1Response` Website content retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Content not found
     * @response `500` `SendError` Internal Server Error
     */
    website: (
      countryCode: ValorantWebsiteLocale,
      query?: {
        /** Category filter; case-sensitive */
        category?: ValorantWebsiteCategory;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<WebsiteV1Response, SendError>({
        path: `/valorant/v1/website/${countryCode}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Looks up the entry by database ID only. The country_code path segment is ignored, is not validated, and does not select the entry locale.
     *
     * @tags valorant
     * @name WebsiteById
     * @summary Get website entry by ID (v1)
     * @request GET:/valorant/v1/website/{country_code}/{db_id}
     * @secure
     * @response `200` `WebsiteByIdV1Response` Website entry retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Content not found
     * @response `500` `SendError` Internal Server Error
     */
    websiteById: (
      dbId: string,
      countryCode: string,
      params: RequestParams = {},
    ) =>
      this.http.request<WebsiteByIdV1Response, SendError>({
        path: `/valorant/v1/website/${countryCode}/${dbId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Matchdetails accepts one or multiple match UUIDs and returns an object for one result or an array for multiple results. Individual match lookup failures are embedded in the successful data envelope. Other resource types use a player UUID, use only the first array entry, and forward queries unchanged. Empty value arrays are invalid.
     *
     * @tags valorant
     * @name Raw
     * @summary Get raw Riot API data (v1)
     * @request POST:/valorant/v1/raw
     * @secure
     * @response `200` `RawV1Response` Raw Riot API data retrieved successfully
     * @response `400` `SendError` Bad Request
     * @response `404` `SendError` Resource not found
     * @response `500` `SendError` Internal Server Error
     */
    raw: (data: RawV1Payload, params: RequestParams = {}) =>
      this.http.request<RawV1Response, SendError>({
        path: `/valorant/v1/raw`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  public = {
    /**
     * No description
     *
     * @tags premium
     * @name GetWebhookSettings
     * @summary Get premium webhook settings
     * @request GET:/public/v1/premium/webhook
     * @secure
     * @response `200` `PremiumWebhookGetResponse` Returns settings and plan as objects or null, plus enriched tracked users. IDs and dates retain BSON Extended JSON format. User display_name and display_tag are null when account enrichment is unavailable.
     * @response `401` `SendError` Unauthorized
     * @response `500` `SendError` Internal Server Error
     */
    getWebhookSettings: (params: RequestParams = {}) =>
      this.http.request<PremiumWebhookGetResponse, SendError>({
        path: `/public/v1/premium/webhook`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags premium
     * @name AddWebhookUser
     * @summary Add premium webhook user
     * @request POST:/public/v1/premium/webhook/users
     * @secure
     * @response `201` `PremiumWebhookUserMutationResponse` Tracked user added successfully
     * @response `400` `SendError` Bad Request
     * @response `401` `SendError` Unauthorized
     * @response `403` `SendError` Premium plan required
     * @response `500` `SendError` Internal Server Error
     */
    addWebhookUser: (
      data: PremiumWebhookUserAddRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<PremiumWebhookUserMutationResponse, SendError>({
        path: `/public/v1/premium/webhook/users`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags premium
     * @name UpdateWebhookUser
     * @summary Update premium webhook user
     * @request PUT:/public/v1/premium/webhook/users/{id}
     * @secure
     * @response `200` `PremiumWebhookUpdateResponse` Tracked user updated successfully
     * @response `400` `SendError` Bad Request
     * @response `401` `SendError` Unauthorized
     * @response `404` `SendError` Tracked user not found
     * @response `500` `SendError` Internal Server Error
     */
    updateWebhookUser: (
      id: string,
      data: PremiumWebhookUserUpdateRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<PremiumWebhookUpdateResponse, SendError>({
        path: `/public/v1/premium/webhook/users/${id}`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags premium
     * @name DeleteWebhookUser
     * @summary Delete premium webhook user
     * @request DELETE:/public/v1/premium/webhook/users/{id}
     * @secure
     * @response `200` `PremiumWebhookDeleteResponse` Tracked user removed successfully
     * @response `400` `SendError` Bad Request
     * @response `401` `SendError` Unauthorized
     * @response `404` `SendError` Tracked user not found
     * @response `500` `SendError` Internal Server Error
     */
    deleteWebhookUser: (id: string, params: RequestParams = {}) =>
      this.http.request<PremiumWebhookDeleteResponse, SendError>({
        path: `/public/v1/premium/webhook/users/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags premium
     * @name ListWebhookDeliveries
     * @summary List premium webhook deliveries
     * @request GET:/public/v1/premium/webhook/deliveries
     * @secure
     * @response `200` `object` Recent delivery attempts with status, error, delivery_id (matches the X-HenrikDev-Delivery header and payload id) and attempt number.
     * @response `401` `SendError` Unauthorized
     * @response `500` `SendError` Internal Server Error
     */
    listWebhookDeliveries: (
      query?: {
        /**
         * Number of deliveries to return, newest first. Default 50, maximum 200.
         * @format int32
         * @min 0
         */
        limit?: number;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<object, SendError>({
        path: `/public/v1/premium/webhook/deliveries`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Resets the tracked user's polling state so the latest match is delivered again on the next poll. Only the most recent match is sent.
     *
     * @tags premium
     * @name RedeliverWebhookUser
     * @summary Redeliver the latest match for a tracked user
     * @request POST:/public/v1/premium/webhook/users/{id}/redeliver
     * @secure
     * @response `200` `object` Redelivery scheduled
     * @response `400` `SendError` Bad Request
     * @response `401` `SendError` Unauthorized
     * @response `404` `SendError` Tracked user not found
     */
    redeliverWebhookUser: (id: string, params: RequestParams = {}) =>
      this.http.request<object, SendError>({
        path: `/public/v1/premium/webhook/users/${id}/redeliver`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Sends a signed sample payload with event TEST synchronously and returns the endpoint's HTTP status. Does not require the webhook to be enabled and is not written to the delivery log.
     *
     * @tags premium
     * @name TestWebhook
     * @summary Send a test event to the configured webhook URL
     * @request POST:/public/v1/premium/webhook/test
     * @secure
     * @response `200` `object` Result of the test request: success, HTTP status (0 if no response) and error text
     * @response `401` `SendError` Unauthorized
     * @response `404` `SendError` No webhook configured
     */
    testWebhook: (params: RequestParams = {}) =>
      this.http.request<object, SendError>({
        path: `/public/v1/premium/webhook/test`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),
  };
}
