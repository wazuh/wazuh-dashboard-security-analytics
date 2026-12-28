/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { useEffect, useState } from 'react';
import { IFieldType } from '../../../../../../src/plugins/data/common';
import { getBrowserServices } from '../../../services/utils/constants';
import { WAZUH_EVENTS_DATA_STREAM_PREFIX } from '../../../utils/constants';

/** Names of the event fields the indexer can't search. Empty while loading or if the lookup fails. */
export const useUnsearchableEventFields = (): string[] => {
  const [fields, setFields] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;

    getBrowserServices()
      .indexPatternsService.getFieldsForWildcard({
        pattern: `${WAZUH_EVENTS_DATA_STREAM_PREFIX}-*`,
      })
      .then((eventFields: IFieldType[]) => {
        if (!isMounted) {
          return;
        }
        setFields(
          eventFields
            // Names starting with an underscore are metadata, such as _source.
            .filter(({ name, searchable }) => !searchable && !name.startsWith('_'))
            .map(({ name }) => name)
        );
      })
      // The warning is only a hint, so the editor works the same without it.
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  return fields;
};
