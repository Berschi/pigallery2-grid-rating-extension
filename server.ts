// Including dev-kit interfaces. It is not necessary, it only helps development with types.
// You need to prefix them with ./node_modules
import type {IExtensionObject, IMetadataFilter} from './node_modules/pigallery2-extension-kit';
import type {TestConfig} from './config';

const DEFAULT_STAR_VIEWBOX = '0 0 640 640';
const STAR_SYMBOL_DEFINITION = `
      <defs>
        <symbol id="star" viewBox="0 0 640 640">
          <path d="M341.5 45.1C337.4 37.1 329.1 32 320.1 32C311.1 32 302.8 37.1 298.7 45.1L225.1 189.3L65.2 214.7C56.3 216.1 48.9 222.4 46.1 231C43.3 239.6 45.6 249 51.9 255.4L166.3 369.9L141.1 529.8C139.7 538.7 143.4 547.7 150.7 553C158 558.3 167.6 559.1 175.7 555L320.1 481.6L464.4 555C472.4 559.1 482.1 558.3 489.4 553C496.7 547.7 500.4 538.8 499 529.8L473.7 369.9L588.1 255.4C594.5 249 596.7 239.6 593.9 231C591.1 222.4 583.8 216.1 574.8 214.7L415 189.3L341.5 45.1z"/>
        </symbol>
      </defs>
`;

interface RatingButtonConfig {
  name: string;
  rating: number;
  innerItems: string;
  viewBox?: string;
}

interface LegacyUIExtension {
  addMediaButton: (buttonConfig: {
    name: string;
    svgIcon: { viewBox?: string; items: string };
    metadataFilter: IMetadataFilter[];
    alwaysVisible: boolean;
  }) => void;
}

const buildStarSvg = (innerItems: string, viewBox: string = DEFAULT_STAR_VIEWBOX) => ({
  viewBox,
  items: `
      ${STAR_SYMBOL_DEFINITION}

      ${innerItems}
    `
});

const addRatingButton = (extension: IExtensionObject<TestConfig>, config: RatingButtonConfig): void => {
  const svgIcon = buildStarSvg(config.innerItems, config.viewBox);
  const metadataFilter: IMetadataFilter[] = [{field: 'rating', comparator: '==', value: config.rating}];

  if (typeof extension.ui.addAction === 'function') {
    extension.ui.addAction({
      id: `rating-${config.rating}`,
      label: config.name,
      svgIcon,
      target: 'media',
      placements: ['mediaTile'],
      when: {metadata: metadataFilter},
      alwaysVisible: true
    });
  } else {
    // Fallback for PiGallery2 < 4.0
    (extension.ui as unknown as LegacyUIExtension).addMediaButton({
      name: config.name,
      svgIcon,
      metadataFilter,
      alwaysVisible: true
    });
  }
};


export const init = async (extension: IExtensionObject<TestConfig>): Promise<void> => {
  extension.Logger.debug(`Extension is setting up. name: ${extension.extensionName}, id: ${extension.extensionId}`);

  /**
   * Adding non-clickable rating indicators to media tiles (1 to 5 stars)
   * Note: button order matters, but always visible buttons will be shown first
   */

  addRatingButton(extension, {
    name: '5',
    rating: 5,
    innerItems: `
      <!-- Top (centered) -->
      <use href="#star" x="0" y="0"  width="280" height="280" fill="red" />
      <use href="#star" x="340" y="0"  width="280" height="280" fill="red" />

      <!-- Bottom row -->
      <use href="#star" x="0" y="340" width="280" height="280" fill="red" />
      <use href="#star" x="340" y="340" width="280" height="280" fill="red" />

      <!-- Center -->
      <use href="#star" x="170" y="170" width="280" height="280" fill="red" />

    `
  });

  addRatingButton(extension, {
    name: '4',
    rating: 4,
    innerItems: `
      <!-- Top (centered) -->
      <use href="#star" x="0" y="0"  width="320" height="320" fill="orange" />
      <use href="#star" x="320" y="0"  width="320" height="320" fill="orange" />

      <!-- Bottom row -->
      <use href="#star" x="0" y="320" width="320" height="320" fill="orange" />
      <use href="#star" x="320" y="320" width="320" height="320" fill="orange" />
    `
  });

  addRatingButton(extension, {
    name: '3',
    rating: 3,
    innerItems: `
      <!-- Top (centered) -->
      <use href="#star" x="160" y="0"  width="320" height="320" fill="yellow" />

      <!-- Bottom row -->
      <use href="#star" x="0" y="320" width="320" height="320" fill="yellow" />
      <use href="#star" x="320" y="320" width="320" height="320" fill="yellow" />
    `
  });

  addRatingButton(extension, {
    name: '2',
    rating: 2,
    innerItems: `
      <use href="#star" x="0"  y="0" width="320" height="320" fill="greenyellow"/>
      <use href="#star" x="320" y="320" width="320" height="320" fill="greenyellow"/>
    `
  });

  addRatingButton(extension, {
    name: '1',
    rating: 1,
    innerItems: `
      <use href="#star" x="160"  y="160" width="320" height="320" fill="limegreen"/>
    `
  });
};

export const cleanUp = async (extension: IExtensionObject<TestConfig>): Promise<void> => {
  extension.Logger.debug('Cleaning up');
};
