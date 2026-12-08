<script>
  import { onMount } from 'svelte';
  import { ICON_SIZE, ICON_STROKE } from '../../../lib/utils/iconDefaults.js';

  import Search from '@lucide/svelte/icons/search';
  import Plus from '@lucide/svelte/icons/plus';
  import Check from '@lucide/svelte/icons/check';
  import X from '@lucide/svelte/icons/x';
  import MoreHorizontal from '@lucide/svelte/icons/more-horizontal';
  import Pencil from '@lucide/svelte/icons/pencil';
  import FileText from '@lucide/svelte/icons/file-text';
  import AlertTriangle from '@lucide/svelte/icons/alert-triangle';

  import IconSearch from '@tabler/icons-svelte-runes/icons/search';
  import IconPlus from '@tabler/icons-svelte-runes/icons/plus';
  import IconCheck from '@tabler/icons-svelte-runes/icons/check';
  import IconX from '@tabler/icons-svelte-runes/icons/x';
  import IconDots from '@tabler/icons-svelte-runes/icons/dots';
  import IconPencil from '@tabler/icons-svelte-runes/icons/pencil';
  import IconFileText from '@tabler/icons-svelte-runes/icons/file-text';
  import IconAlertTriangle from '@tabler/icons-svelte-runes/icons/alert-triangle';

  const lucideSamples = [Search, Plus, Check, X, MoreHorizontal, Pencil, FileText, AlertTriangle];
  const tablerSamples = [IconSearch, IconPlus, IconCheck, IconX, IconDots, IconPencil, IconFileText, IconAlertTriangle];

  const sizes = [
    { name: '--ds-icon-size-compact', px: ICON_SIZE.compact, label: 'Compact' },
    { name: '--ds-icon-size-metadata', px: ICON_SIZE.metadata, label: 'Metadata' },
    { name: '--ds-icon-size-inline', px: ICON_SIZE.inline, label: 'Inline' },
    { name: '--ds-icon-size-action', px: ICON_SIZE.action, label: 'Action' },
    { name: '--ds-icon-size-navigation', px: ICON_SIZE.navigation, label: 'Navigation' },
    { name: '--ds-icon-size-header', px: ICON_SIZE.header, label: 'Header' },
  ];

  const strokes = [
    { family: 'Lucide', name: '--ds-icon-stroke', fallback: ICON_STROKE.lucide, default: 2 },
    { family: 'Tabler', name: '--ds-icon-stroke-tabler', fallback: ICON_STROKE.tabler, default: 2 },
    { family: 'Emphasis', name: '--ds-icon-stroke-emphasis', fallback: ICON_STROKE.emphasis, default: null },
  ];

  const dynamicLucide = Object.entries({ search: Search, 'file-text': FileText, check: Check });
  const dynamicTabler = Object.entries({ search: IconSearch, 'file-text': IconFileText, check: IconCheck });
  let dynamicKey = $state('search');
  const LucideDynamic = $derived(dynamicLucide.find(([key]) => key === dynamicKey)?.[1] ?? Search);
  const TablerDynamic = $derived(dynamicTabler.find(([key]) => key === dynamicKey)?.[1] ?? IconSearch);

  let lucideRuleRef;
  let tablerRuleRef;
  let computed = $state({ lucide: '', tabler: '' });

  onMount(() => {
    const read = (node) => {
      const svg = node?.querySelector('svg');
      return svg ? getComputedStyle(svg).strokeWidth : '';
    };
    computed = { lucide: read(lucideRuleRef), tabler: read(tablerRuleRef) };
  });
</script>

<div class="p-8 max-w-6xl">
  <h1 class="text-2xl font-semibold mb-2 text-ds-text">Icons</h1>
  <p class="mb-8 text-ds-text-subtle">
    Two outline families, one optical treatment. Lucide covers shared controls, pickers and
    metadata; Tabler covers the navigation rail and registries. Keep both families and the stored
    icon identifiers — only the outline weight and icons' rendered size roles are shared.
  </p>

  <section class="mb-10">
    <h2 class="text-lg font-medium mb-4 text-ds-text">Outline roles</h2>
    <div class="grid gap-4 md:grid-cols-3">
      {#each strokes as stroke}
        <div class="p-4 rounded-lg bg-ds-surface-raised border border-ds-border">
          <p class="text-sm mb-1 text-ds-text">{stroke.family}</p>
          <code class="text-xs text-ds-text-subtle">{stroke.name}</code>
          <p class="text-xs mt-1 text-ds-text-subtle">
            {stroke.fallback}
            {#if stroke.default != null}
              (library default {stroke.default})
            {:else}
              (opt-in for small glyphs on filled shapes)
            {/if}
          </p>
        </div>
      {/each}
    </div>
    <div
      class="mt-4 p-4 rounded-lg text-sm bg-ds-surface-raised border border-ds-border text-ds-text-subtle"
    >
      <p class="mb-2">
        Family-default glyphs (stroke <code>2</code>) are restroked by
        <code>design-system/icons.css</code>. Authored per-instance values — chart geometry,
        workflow connectors, filled state indicators and small emphasis checks — are untouched.
      </p>
      <p>
        Computed stroke, this page:
        <span bind:this={lucideRuleRef} class="text-ds-text"><Search size={16} /></span>
        Lucide {computed.lucide || '…'} ·
        <span bind:this={tablerRuleRef} class="text-ds-text"><IconSearch size={16} /></span>
        Tabler {computed.tabler || '…'}
      </p>
    </div>
  </section>

  <section class="mb-10">
    <h2 class="text-lg font-medium mb-4 text-ds-text">Family comparison at role sizes</h2>
    {#each sizes as size}
      <div
        class="mb-3 flex flex-wrap items-center gap-6 rounded-lg p-4 bg-ds-surface-raised border border-ds-border"
      >
        <div class="w-40">
          <p class="text-sm text-ds-text">{size.label}</p>
          <code class="text-xs text-ds-text-subtle">{size.px}px</code>
        </div>
        <div class="flex items-center gap-4 text-ds-text">
          {#each lucideSamples as Icon}
            <Icon size={size.px} />
          {/each}
          <span class="text-ds-border-bold">|</span>
          {#each tablerSamples as Icon}
            <Icon size={size.px} />
          {/each}
        </div>
      </div>
    {/each}
    <p class="mt-2 text-xs text-ds-text-subtle">
      Lucide left of the divider, Tabler right. Compare at 100% zoom: the lighter outline is not
      an accessibility benchmark substitute, so check glyph recognition at each size.
    </p>
  </section>

  <section class="mb-10">
    <h2 class="text-lg font-medium mb-4 text-ds-text">Dynamic and interactive specimens</h2>
    <div
      class="grid gap-4 md:grid-cols-2 bg-ds-surface-raised border border-ds-border"
    >
      <div class="p-4">
        <p class="text-sm mb-3 text-ds-text">Dynamic icon (data-resolved)</p>
        <div class="flex items-center gap-4 text-ds-text">
          <LucideDynamic size={ICON_SIZE.inline} />
          <LucideDynamic size={ICON_SIZE.navigation} />
          <span class="text-ds-border-bold">|</span>
          <TablerDynamic size={ICON_SIZE.inline} />
          <TablerDynamic size={ICON_SIZE.navigation} />
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          {#each ['search', 'file-text', 'check'] as key}
            <button
              type="button"
              class="rounded border px-2 py-1 text-xs border-ds-border text-ds-text-subtle"
              class:border-ds-border-focused={dynamicKey === key}
              class:bg-ds-surface-selected={dynamicKey === key}
              class:text-ds-text={dynamicKey === key}
              onclick={() => (dynamicKey = key)}
            >
              {key}
            </button>
          {/each}
        </div>
      </div>
      <div class="p-4">
        <p class="text-sm mb-3 text-ds-text">Icon-only actions keep names and hit areas</p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded p-2 text-ds-icon-subtle bg-ds-background-neutral"
            title="Lucide action"
            aria-label="Lucide action"
          >
            <Pencil size={ICON_SIZE.inline} />
          </button>
          <button
            type="button"
            class="rounded p-2 text-ds-icon-subtle bg-ds-background-neutral"
            title="Tabler action"
            aria-label="Tabler action"
          >
            <IconPencil size={ICON_SIZE.inline} />
          </button>
          <button
            type="button"
            class="rounded p-2 text-ds-icon-subtle bg-ds-background-neutral"
            title="Emphasis on a filled state"
            aria-label="Emphasis on a filled state"
          >
            <Check size={ICON_SIZE.compact} strokeWidth={ICON_STROKE.emphasis} />
          </button>
        </div>
      </div>
    </div>
  </section>
</div>
