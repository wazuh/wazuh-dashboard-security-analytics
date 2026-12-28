/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { load } from 'js-yaml';
import { castArray, isPlainObject, uniq } from 'lodash';

/** Field names used by a rule's detection, without modifiers (`a.b|contains` is `a.b`). */
export const getDetectionFields = (detectionYml: string): string[] => {
  let detection: unknown;
  try {
    detection = load(detectionYml);
  } catch {
    return [];
  }

  if (!isPlainObject(detection)) {
    return [];
  }

  // A selection is a map of fields or a list of them; condition, timeframe and keywords are not.
  const fields = Object.values(detection as object)
    .flatMap((selection) => castArray(selection))
    .filter(isPlainObject)
    .flatMap((fieldMap) => Object.keys(fieldMap))
    .map((key) => key.split('|')[0]);

  return uniq(fields);
};
