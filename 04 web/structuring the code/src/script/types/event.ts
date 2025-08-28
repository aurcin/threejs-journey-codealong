import { EVENT_TYPES } from '../utils/constants';

export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES];
