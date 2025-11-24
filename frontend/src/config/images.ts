// Auction item images mapping based on imageHash
export const AUCTION_IMAGES: Record<string, { url: string; type: 'image' | 'video' }> = {
  'QmCryptoPunk7804Hash': {
    url: 'https://i2c.seadn.io/ethereum/0xb47e3cd837ddf8e4c57f05d70ab865de6e193bbb/e8ea0f7379df7d9f623b8211697301/5ce8ea0f7379df7d9f623b8211697301.png?w=1000',
    type: 'image',
  },
  'QmBeepleEverydaysHash': {
    url: 'https://raw2.seadn.io/ethereum/0xd92e44ac213b9ebda0178e1523cc0ce177b7fa96/5eefb33fb7de1fe3438878279abbf740.mp4',
    type: 'video',
  },
  'QmBoredApe1234Hash': {
    url: 'https://i2c.seadn.io/base/0x7e72abdf47bd21bf0ed6ea8cb8dad60579f3fb50/34234bf162d45933d645055a11c1b6/a834234bf162d45933d645055a11c1b6.png?w=1000',
    type: 'image',
  },
  'QmBitcoinPizzaHash': {
    url: 'https://i2c.seadn.io/ethereum/0x4ae57798aef4af99ed03818f83d2d8aca89952c7/1e7e0a117ea188dda46a573e7e2b930f.png?w=1000',
    type: 'image',
  },
  'QmEthereumGenesisHash': {
    url: 'https://i2c.seadn.io/ethereum/0xb80fbf6cdb49c33dc6ae4ca11af8ac47b0b4c0f3/1bfcee336dc4e44facc5d064dbd9d488.png?w=1000',
    type: 'image',
  },
};

export const getAuctionImage = (imageHash: string) => {
  return AUCTION_IMAGES[imageHash] || null;
};
