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

export interface DetailError {
  detail?: any;
}

export interface HdevApiKeyRequest {
  hdev_api_key: string;
}

export interface MessageResponse {
  message: string;
}

export interface OverlayResponse {
  agent_role_override: string;
  animations_enabled: boolean;
  auto_accent_mode: string;
  background_color: string;
  /** @format int64 */
  cam_bar_width: number;
  capsule_color: string;
  capsule_color_mode: string;
  corner_position: string;
  disabled_accent_bar: boolean;
  disabled_background: boolean;
  disabled_background_gradient: boolean;
  disabled_blur: boolean;
  disabled_border: boolean;
  disabled_glow_effect: boolean;
  disabled_last_match_points: boolean;
  disabled_leaderboard_place: boolean;
  disabled_peak_rank_icon: boolean;
  disabled_peak_rr: boolean;
  disabled_progress: boolean;
  disabled_shadow: boolean;
  disabled_shield_indicator: boolean;
  disabled_slot_underline: boolean;
  disabled_win_lose: boolean;
  /** @format int64 */
  goal_tier: number;
  hdev_api_key: string | null;
  id: string;
  lose_color: string;
  name: string;
  overlay_font: string;
  overlay_language: string;
  overlay_style: string;
  overlay_type: string;
  primary_color: string;
  progress_bg_color: string;
  progress_color: string;
  riot_id: string | null;
  text_color: string;
  /** @format int64 */
  ticker_mask: number;
  win_color: string;
}

export interface OverlaySettingsRequest {
  agentRoleOverride?: string;
  animationsEnabled?: boolean;
  autoAccentMode?: string;
  backgroundColor?: string;
  /** @format int64 */
  camBarWidth?: number;
  capsuleColor?: string;
  capsuleColorMode?: string;
  cornerPosition?: string;
  disabledAccentBar?: boolean;
  disabledBackground?: boolean;
  disabledBackgroundGradient?: boolean;
  disabledBlur?: boolean;
  disabledBorder?: boolean;
  disabledGlowEffect?: boolean;
  disabledLastMatchPoints?: boolean;
  disabledLeaderboardPlace?: boolean;
  disabledPeakRR?: boolean;
  disabledPeakRankIcon?: boolean;
  disabledProgress?: boolean;
  disabledShadow?: boolean;
  disabledShieldIndicator?: boolean;
  disabledSlotUnderline?: boolean;
  disabledWinLose?: boolean;
  /** @format int64 */
  goalTier?: number;
  loseColor?: string;
  name?: string;
  overlayFont?: string;
  overlayLanguage?: string;
  overlayStyle?: string;
  overlayType?: string;
  primaryTextColor?: string;
  progressBgColor?: string;
  progressColor?: string;
  textColor?: string;
  /** @format int64 */
  tickerMask?: number;
  winColor?: string;
  [key: string]: any;
}

export interface OverlaySettingsResponse {
  message: string;
  settings: Record<string, any>;
}

export interface OverlaysListBodyBody {
  overlays: any[] | null;
}

export interface PingOutput {
  ping: string;
  redis_connected: boolean;
  scheduler_running: boolean;
  status: string;
  timestamp: string;
  /** @format double */
  uptime: number;
}

export interface ReadyBodyBody {
  status: string;
}

export interface Response {
  followers: string;
  img: string;
  live: boolean;
  username: string;
  verified: boolean;
  /** @format int64 */
  viewers: number | null;
}

export interface RiotIDRequest {
  riot_id: string;
}

export interface StreamersStats {
  cache_refreshed: boolean;
  last_updated: string;
  /** @format int64 */
  offline_streamers: number;
  /** @format double */
  online_percentage: number;
  /** @format int64 */
  online_streamers: number;
  /** @format int64 */
  total_followers: number;
  /** @format int64 */
  total_streamers: number;
  /** @format int64 */
  total_viewers: number;
  /** @format int64 */
  verified_online: number;
  /** @format double */
  verified_percentage: number;
  /** @format int64 */
  verified_streamers: number;
}

export interface UserProfile {
  avatar_url: string | null;
  broadcaster_type: string | null;
  /** @format int64 */
  id: number;
  overlay_id: string;
  twitch_display_name: string | null;
  twitch_id: string | null;
  username: string;
}

/** @default "live_status" */
export enum GetMixedSortedStreamersParamsPrimarySortEnum {
  Followers = "followers",
  Viewers = "viewers",
  Username = "username",
  LiveStatus = "live_status",
}

/** @default "followers" */
export enum GetMixedSortedStreamersParamsSecondarySortEnum {
  Followers = "followers",
  Viewers = "viewers",
  Username = "username",
  LiveStatus = "live_status",
}

/** @default "desc" */
export enum GetMixedSortedStreamersParamsSortOrderEnum {
  Asc = "asc",
  Desc = "desc",
}

/** @default "followers" */
export enum GetSortedStreamersParamsSortByEnum {
  Followers = "followers",
  Viewers = "viewers",
  Username = "username",
  LiveStatus = "live_status",
}

/** @default "desc" */
export enum GetSortedStreamersParamsSortOrderEnum {
  Asc = "asc",
  Desc = "desc",
}

/** @default "followers" */
export enum GetTopStreamersParamsByEnum {
  Followers = "followers",
  Viewers = "viewers",
  Username = "username",
  LiveStatus = "live_status",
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
  public baseUrl: string = "";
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
 * @title VALORY.SU
 * @version 1.0.0
 *
 * API
 */
export class Api<SecurityDataType extends unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  api = {
    /**
     * No description
     *
     * @tags Auth
     * @name TwitchCallback
     * @summary Handle Twitch OAuth callback
     * @request GET:/api/auth/callback
     * @response `204` `void` No Content
     * @response `default` `DetailError` Error
     */
    twitchCallback: (
      query?: {
        code?: string;
        state?: string;
        error?: string;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<void, any>({
        path: `/api/auth/callback`,
        method: "GET",
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name TwitchLogin
     * @summary Initiate Twitch OAuth login
     * @request GET:/api/auth/login/twitch
     * @response `204` `void` No Content
     * @response `default` `DetailError` Error
     */
    twitchLogin: (params: RequestParams = {}) =>
      this.http.request<void, any>({
        path: `/api/auth/login/twitch`,
        method: "GET",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Overlay
     * @name GetOverlay
     * @summary Retrieves a specific overlay by its ID
     * @request GET:/api/overlay/{overlay_id}
     * @response `200` `OverlayResponse` OK
     * @response `default` `DetailError` Error
     */
    getOverlay: (overlayId: string, params: RequestParams = {}) =>
      this.http.request<OverlayResponse, any>({
        path: `/api/overlay/${overlayId}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Streamers
     * @name GetAllStreamers
     * @summary Get all streamers
     * @request GET:/api/streamers/
     * @response `200` `(any)[] | null` OK
     * @response `default` `DetailError` Error
     */
    getAllStreamers: (
      query?: {
        live_only?: boolean;
        verified_only?: boolean;
        limit?: string;
        refresh_cache?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<any[] | null, any>({
        path: `/api/streamers/`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Streamers
     * @name GetMixedSortedStreamers
     * @summary Get streamers with mixed sorting
     * @request GET:/api/streamers/mixed-sort
     * @response `200` `(any)[] | null` OK
     * @response `default` `DetailError` Error
     */
    getMixedSortedStreamers: (
      query?: {
        /** @default "live_status" */
        primary_sort?: GetMixedSortedStreamersParamsPrimarySortEnum;
        /** @default "followers" */
        secondary_sort?: GetMixedSortedStreamersParamsSecondarySortEnum;
        /** @default "desc" */
        sort_order?: GetMixedSortedStreamersParamsSortOrderEnum;
        verified_only?: boolean;
        limit?: string;
        refresh_cache?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<any[] | null, any>({
        path: `/api/streamers/mixed-sort`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Streamers
     * @name GetOnlineStreamers
     * @summary Get online streamers
     * @request GET:/api/streamers/online
     * @response `200` `(any)[] | null` OK
     * @response `default` `DetailError` Error
     */
    getOnlineStreamers: (
      query?: {
        limit?: string;
        verified_only?: boolean;
        refresh_cache?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<any[] | null, any>({
        path: `/api/streamers/online`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Streamers
     * @name GetSortedStreamers
     * @summary Get sorted streamers
     * @request GET:/api/streamers/sorted
     * @response `200` `(any)[] | null` OK
     * @response `default` `DetailError` Error
     */
    getSortedStreamers: (
      query?: {
        /** @default "followers" */
        sort_by?: GetSortedStreamersParamsSortByEnum;
        /** @default "desc" */
        sort_order?: GetSortedStreamersParamsSortOrderEnum;
        live_only?: boolean;
        verified_only?: boolean;
        limit?: string;
        refresh_cache?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<any[] | null, any>({
        path: `/api/streamers/sorted`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Streamers
     * @name GetStreamersStats
     * @summary Get streamers statistics
     * @request GET:/api/streamers/stats
     * @response `200` `StreamersStats` OK
     * @response `default` `DetailError` Error
     */
    getStreamersStats: (
      query?: {
        refresh_cache?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<StreamersStats, any>({
        path: `/api/streamers/stats`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Streamers
     * @name GetTopStreamers
     * @summary Get top streamers
     * @request GET:/api/streamers/top
     * @response `200` `(any)[] | null` OK
     * @response `default` `DetailError` Error
     */
    getTopStreamers: (
      query?: {
        /** @default "followers" */
        by?: GetTopStreamersParamsByEnum;
        limit?: string;
        live_only?: boolean;
        verified_only?: boolean;
        refresh_cache?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.http.request<any[] | null, any>({
        path: `/api/streamers/top`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name ReadUsersMe
     * @summary Получить информацию о текущем пользователе
     * @request GET:/api/users/me
     * @response `200` `UserProfile` OK
     * @response `default` `DetailError` Error
     */
    readUsersMe: (params: RequestParams = {}) =>
      this.http.request<UserProfile, any>({
        path: `/api/users/me`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name SetHdevApiKey
     * @summary Установить HDEV API key
     * @request POST:/api/users/me/hdev_api_key
     * @response `200` `MessageResponse` OK
     * @response `default` `DetailError` Error
     */
    setHdevApiKey: (data: HdevApiKeyRequest, params: RequestParams = {}) =>
      this.http.request<MessageResponse, any>({
        path: `/api/users/me/hdev_api_key`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name SaveOverlaySettings
     * @summary Сохранить настройки оверлея
     * @request POST:/api/users/me/overlay
     * @response `200` `OverlaySettingsResponse` OK
     * @response `default` `DetailError` Error
     */
    saveOverlaySettings: (
      data: OverlaySettingsRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<OverlaySettingsResponse, any>({
        path: `/api/users/me/overlay`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name ListUserOverlays
     * @summary Список оверлеев пользователя
     * @request GET:/api/users/me/overlays
     * @response `200` `OverlaysListBodyBody` OK
     * @response `default` `DetailError` Error
     */
    listUserOverlays: (params: RequestParams = {}) =>
      this.http.request<OverlaysListBodyBody, any>({
        path: `/api/users/me/overlays`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name CreateUserOverlay
     * @summary Создать новый оверлей
     * @request POST:/api/users/me/overlays
     * @response `200` `OverlaySettingsResponse` OK
     * @response `default` `DetailError` Error
     */
    createUserOverlay: (
      data: OverlaySettingsRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<OverlaySettingsResponse, any>({
        path: `/api/users/me/overlays`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name DeleteUserOverlay
     * @summary Удалить оверлей
     * @request DELETE:/api/users/me/overlays/{overlay_id}
     * @response `200` `MessageResponse` OK
     * @response `default` `DetailError` Error
     */
    deleteUserOverlay: (overlayId: string, params: RequestParams = {}) =>
      this.http.request<MessageResponse, any>({
        path: `/api/users/me/overlays/${overlayId}`,
        method: "DELETE",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name UpdateUserOverlay
     * @summary Обновить настройки конкретного оверлея
     * @request PATCH:/api/users/me/overlays/{overlay_id}
     * @response `200` `OverlaySettingsResponse` OK
     * @response `default` `DetailError` Error
     */
    updateUserOverlay: (
      overlayId: string,
      data: OverlaySettingsRequest,
      params: RequestParams = {},
    ) =>
      this.http.request<OverlaySettingsResponse, any>({
        path: `/api/users/me/overlays/${overlayId}`,
        method: "PATCH",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name SetRiotId
     * @summary Установить Riot ID
     * @request POST:/api/users/me/riotid
     * @response `200` `MessageResponse` OK
     * @response `default` `DetailError` Error
     */
    setRiotId: (data: RiotIDRequest, params: RequestParams = {}) =>
      this.http.request<MessageResponse, any>({
        path: `/api/users/me/riotid`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Utilities
     * @name Ping
     * @summary Проверить работоспособность сервиса
     * @request GET:/api/utils/ping
     * @response `200` `PingOutput` OK
     * @response `default` `DetailError` Error
     */
    ping: (params: RequestParams = {}) =>
      this.http.request<PingOutput, any>({
        path: `/api/utils/ping`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Utilities
     * @name Ready
     * @summary Проверить доступность PostgreSQL
     * @request GET:/api/utils/ready
     * @response `200` `ReadyBodyBody` OK
     * @response `default` `DetailError` Error
     */
    ready: (params: RequestParams = {}) =>
      this.http.request<ReadyBodyBody, any>({
        path: `/api/utils/ready`,
        method: "GET",
        format: "json",
        ...params,
      }),
  };
}
