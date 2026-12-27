'use strict';

const assert = require('assert');
const { Block, Blockchain } = require('../blockchain');

function test(name, callback) {
  try {
    callback();
    console.log('✓ ' + name);
  } catch (error) {
    console.error('✗ ' + name);
    throw error;
  }
}

test('mining includes the nonce and satisfies the requested difficulty', () => {
  const block = new Block('test-time', { amount: 10 });
  const hash = block.mine(2);

  assert.strictEqual(hash, block.getHash());
  assert.strictEqual(hash.substring(0, 2), '00');
  assert(block.nonce > 0);
});

test('adding a block links it to the previous block and keeps the chain valid', () => {
  const chain = new Blockchain();
  chain.difficulty = 2;
  const block = chain.addBlock(new Block('test-time', { from: 'A', to: 'B' }));

  assert.strictEqual(block.prevHash, chain.chain[0].hash);
  assert.strictEqual(chain.chain.length, 2);
  assert.strictEqual(chain.isValid(), true);
});

test('tampering with block data invalidates the chain', () => {
  const chain = new Blockchain();
  chain.addBlock(new Block('test-time', { amount: 10 }));

  chain.chain[1].data.amount = 999;
  assert.strictEqual(chain.isValid(), false);
});

test('tampering with a previous-hash link invalidates the chain', () => {
  const chain = new Blockchain();
  chain.addBlock(new Block('test-time', { amount: 10 }));

  chain.chain[1].prevHash = 'tampered';
  assert.strictEqual(chain.isValid(), false);
});

test('a correctly re-hashed block without proof-of-work is rejected', () => {
  const chain = new Blockchain();
  chain.difficulty = 2;

  const block = new Block('proof-of-work-test', { amount: 10 });
  block.prevHash = chain.getLastBlock().hash;
  block.hash = block.getHash();

  // Ensure the fixture is linked correctly but deliberately does not meet difficulty.
  while (block.hash.substring(0, 2) === '00') {
    block.nonce++;
    block.hash = block.getHash();
  }

  chain.chain.push(block);
  assert.strictEqual(block.hash, block.getHash());
  assert.strictEqual(chain.isValid(), false);
});

test('tampering with the genesis block is detected', () => {
  const chain = new Blockchain();
  chain.chain[0].timestamp = 'changed';
  assert.strictEqual(chain.isValid(), false);
});

test('invalid mining difficulty is rejected', () => {
  const block = new Block('test-time');
  assert.throws(() => block.mine(-1), RangeError);
  assert.throws(() => block.mine(1.5), RangeError);
});

test('only Block instances can be added', () => {
  const chain = new Blockchain();
  assert.throws(() => chain.addBlock({ data: 'not a block' }), TypeError);
});

console.log('All blockchain tests passed.');
