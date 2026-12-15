/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import {
  buildIntegrationDetailsRoute,
  getIntegrationsTableColumns,
  getIntegrationsTableSearchConfig,
  getPromoteChangeName,
  getSelectedTabFromUrl,
  IntegrationTableItem,
} from './helpers';
import { INTEGRATION_DETAILS_TAB } from './constants';
import { ROUTES } from '../../../utils/constants';
import { setupCoreStart } from '../../../../test/utils/helpers';
import { getApplication } from '../../../services/utils/constants';

beforeAll(() => {
  setupCoreStart();
  (getApplication().getUrlForApp as jest.Mock).mockImplementation(
    (appId: string, options?: { path?: string }) => `/app/${appId}${options?.path ?? ''}`
  );
});

afterEach(() => {
  jest.clearAllMocks();
});

const buildItem = (overrides: Partial<IntegrationTableItem> = {}): IntegrationTableItem => ({
  // `id` is the OpenSearch `_id`, unique per space copy; `documentId` is shared across the
  // copies of a promoted integration. They differ in every space but draft.
  id: 'int-1',
  documentId: 'doc-1',
  title: 'aws',
  category: 'cloud',
  mode: '',
  space: 'custom-space',
  decoders: 0,
  kvdbs: 0,
  rules: 0,
  status: 'enabled',
  ...overrides,
});

// Custom is reached through test, so a change made in draft is promoted twice.
const through = (space: string) => (space === 'custom' ? ' through the test space' : '');

describe('getIntegrationsTableColumns — entity count columns', () => {
  const renderCountColumn = (field: 'rules' | 'decoders' | 'kvdbs', item: IntegrationTableItem) => {
    const columns = getIntegrationsTableColumns({
      showDetails: jest.fn(),
      setItemForAction: jest.fn(),
    });
    const column = columns.find((c) => c.field === field);
    return render(<>{column!.render!(item[field], item)}</>);
  };

  it("renders a non-zero count as a link whose href navigates pre-filtered by the row's own space", () => {
    const item = buildItem({ rules: 3, space: 'custom-space' });
    renderCountColumn('rules', item);

    const link = screen.getByText('3').closest('a');
    expect(link).toHaveAttribute(
      'href',
      `/app/rules#${ROUTES.RULES}?integration=aws&space=custom-space`
    );
  });

  it('renders a zero count as a disabled EuiLink (not an anchor), with no navigable href', () => {
    const item = buildItem({ decoders: 0 });
    renderCountColumn('decoders', item);

    const link = screen.getByText('0');
    expect(link.closest('a')).toBeNull();
    expect(link.closest('button')).toBeDisabled();
  });

  it("uses the row's own space, not a page-level space filter, when building the target href", () => {
    const item = buildItem({ kvdbs: 2, space: 'promoted-space' });
    renderCountColumn('kvdbs', item);

    const link = screen.getByText('2').closest('a');
    expect(link).toHaveAttribute(
      'href',
      `/app/kvdbs#${ROUTES.KVDBS}?integration=aws&space=promoted-space`
    );
  });

  it('wraps a non-zero count in a tooltip that names the entity, and the href stays unchanged', async () => {
    const item = buildItem({ rules: 3 });
    renderCountColumn('rules', item);

    const link = screen.getByText('3');
    fireEvent.mouseOver(link);
    expect(await screen.findByRole('tooltip', { hidden: true })).toHaveTextContent('rules');
    expect(link.closest('a')).toHaveAttribute(
      'href',
      `/app/rules#${ROUTES.RULES}?integration=aws&space=custom-space`
    );
  });

  it('wraps a zero count in a tooltip explaining there is nothing to open, and the link stays disabled', async () => {
    const item = buildItem({ decoders: 0 });
    renderCountColumn('decoders', item);

    const link = screen.getByText('0');
    fireEvent.mouseOver(link);
    expect(await screen.findByRole('tooltip', { hidden: true })).toHaveTextContent('decoders');
    expect(link.closest('a')).toBeNull();
  });

  it('gives Rules, Decoders and KVDBs their own distinct tooltip copy for the same count', async () => {
    const item = buildItem({ rules: 1, decoders: 1, kvdbs: 1 });

    const rulesRender = renderCountColumn('rules', item);
    fireEvent.mouseOver(screen.getByText('1'));
    const rulesTooltip = await screen.findByRole('tooltip', { hidden: true });
    expect(rulesTooltip).toHaveTextContent('rules');
    fireEvent.mouseOut(screen.getByText('1'));
    rulesRender.unmount();

    renderCountColumn('kvdbs', item);
    const kvdbLinks = screen.getAllByText('1');
    fireEvent.mouseOver(kvdbLinks[kvdbLinks.length - 1]);
    const kvdbsTooltip = await screen.findByRole('tooltip', { hidden: true });
    expect(kvdbsTooltip).toHaveTextContent('KVDBs');
  });
});

describe('getIntegrationsTableColumns — opening an integration', () => {
  const renderTitle = (item: IntegrationTableItem, showDetails: (id: string) => void) => {
    const columns = getIntegrationsTableColumns({ showDetails, setItemForAction: jest.fn() });
    const column = columns.find((c) => c.field === 'title');
    return render(<>{column!.render!(item.title, item)}</>);
  };

  it('opens it by the id shared across space copies, not by the per-copy _id', () => {
    // A promoted integration has a different `_id` in each space, and the detail view looks
    // it up by `document.id` plus the space, so linking by `_id` reported it as not found.
    const showDetails = jest.fn();
    renderTitle(buildItem({ id: 'os-id-in-custom', documentId: 'shared-doc-id' }), showDetails);

    fireEvent.click(screen.getByText('aws'));

    expect(showDetails).toHaveBeenCalledWith('shared-doc-id');
  });
});

describe('buildIntegrationDetailsRoute', () => {
  it('builds the bare details route when there is no space and no tab', () => {
    expect(buildIntegrationDetailsRoute('wazuh-core')).toBe('/integrations/wazuh-core');
  });

  it('carries the space and the open tab', () => {
    expect(
      buildIntegrationDetailsRoute('wazuh-core', {
        space: 'draft',
        tab: INTEGRATION_DETAILS_TAB.DECODERS,
      })
    ).toBe('/integrations/wazuh-core?space=draft&tab=decoders');
  });

  it('omits the tab param for Details, which is the tab the view opens on anyway', () => {
    expect(
      buildIntegrationDetailsRoute('wazuh-core', {
        space: 'draft',
        tab: INTEGRATION_DETAILS_TAB.DETAILS,
      })
    ).toBe('/integrations/wazuh-core?space=draft');
  });
});

describe('getSelectedTabFromUrl', () => {
  it('reads a known tab', () => {
    expect(getSelectedTabFromUrl('?tab=kvdbs')).toBe(INTEGRATION_DETAILS_TAB.KVDBS);
    expect(getSelectedTabFromUrl('?space=draft&tab=detection_rules')).toBe(
      INTEGRATION_DETAILS_TAB.DETECTION_RULES
    );
  });

  it('falls back to Details for a missing or unknown tab', () => {
    expect(getSelectedTabFromUrl('')).toBe(INTEGRATION_DETAILS_TAB.DETAILS);
    expect(getSelectedTabFromUrl('?space=draft')).toBe(INTEGRATION_DETAILS_TAB.DETAILS);
    expect(getSelectedTabFromUrl('?tab=nope')).toBe(INTEGRATION_DETAILS_TAB.DETAILS);
  });
});

describe('getIntegrationsTableColumns — row Edit and Delete actions by space', () => {
  const getActions = (editDetails?: jest.Mock) => {
    const column: any = getIntegrationsTableColumns({
      showDetails: jest.fn(),
      editDetails,
      setItemForAction: jest.fn(),
    }).find((c: any) => c.name === 'Actions');
    return column.actions as any[];
  };

  const blockedActions = (item: IntegrationTableItem) =>
    getActions(jest.fn()).filter((a) => a.render && a.available(item));

  const regularActions = (item: IntegrationTableItem) =>
    getActions(jest.fn())
      .filter((a) => a.onClick && a.available?.(item) !== false)
      .map((a) => a.name);

  it.each(['test', 'custom'])(
    'adds a disabled Edit and Delete with the promotion reason in %s',
    (space) => {
      const item = buildItem({ space });
      const [edit, remove] = blockedActions(item).map((a) => a.render(item).props);

      expect(blockedActions(item).length).toBe(2);
      expect(edit.label).toBe('Edit');
      expect(edit.reason).toBe(
        `Integrations in the ${space} space change only through promotion. To change one, edit it in the draft space and promote the change${through(
          space
        )}.`
      );
      expect(remove.label).toBe('Delete');
      expect(remove.reason).toBe(
        `Integrations in the ${space} space change only through promotion. To remove one, delete it in the draft space and promote the change${through(
          space
        )}.`
      );
      expect(regularActions(item)).toEqual(['View']);
    }
  );

  it('keeps the regular Edit and Delete in draft, with no disabled actions', () => {
    const item = buildItem({ space: 'draft' });
    expect(blockedActions(item).length).toBe(0);
    expect(regularActions(item)).toEqual(['View', 'Edit', 'Delete']);
  });

  it('shows no Edit or Delete in standard, which has no promotion path', () => {
    const item = buildItem({ space: 'standard' });
    expect(blockedActions(item).length).toBe(0);
    expect(regularActions(item)).toEqual(['View']);
  });

  it('opens the details in edit mode from the draft Edit action', () => {
    const editDetails = jest.fn();
    const item = buildItem({ space: 'draft', documentId: 'doc-9' });
    getActions(editDetails)
      .find((a) => a.name === 'Edit' && a.onClick)
      .onClick(item);
    expect(editDetails).toHaveBeenCalledWith('doc-9', 'draft');
  });
});

describe('getPromoteChangeName', () => {
  const available = {
    decoders: { d_abc: 'decoder/apache-access/0', xyz: 'decoder/syslog/0' },
  } as any;

  it('names the policy row after the source space, not the policy title', () => {
    expect(
      getPromoteChangeName('policy', 'p1', { policy: { p1: 'Custom space' } } as any, 'draft')
    ).toBe('Draft space settings');
  });

  it('uses the title listed in the available promotions', () => {
    expect(getPromoteChangeName('decoders', 'd_abc', available, 'draft')).toBe(
      'decoder/apache-access/0'
    );
    expect(getPromoteChangeName('decoders', 'd_xyz', available, 'draft')).toBe('decoder/syslog/0');
  });

  it('falls back to the id when no title is listed', () => {
    expect(getPromoteChangeName('decoders', 'missing', available, 'draft')).toBe('missing');
  });
});

describe('getIntegrationsTableSearchConfig', () => {
  it('filters the table while typing, without waiting for Enter', () => {
    expect((getIntegrationsTableSearchConfig() as any).box.incremental).toBe(true);
  });
});
