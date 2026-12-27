'use strict';

const crypto = require('crypto');

const SHA256 = (message) => crypto.createHash('sha256').update(message).digest('hex');
const hasValidDifficulty = (difficulty) =>
  Number.isInteger(difficulty) && difficulty >= 0 && difficulty <= 64;

class Block {
  constructor(timestamp = '', data = []) {
    this.timestamp = timestamp;
    // This information should contain data such as transactions.
    this.data = data;
    this.prevHash = '';
    this.nonce = 0;
    this.hash = this.getHash();
  }

  getHash() {
    // Serialize the fields as an array to avoid ambiguous string concatenation.
    return SHA256(JSON.stringify([this.prevHash, this.timestamp, this.data, this.nonce]));
  }

  mine(difficulty) {
    if (!hasValidDifficulty(difficulty)) {
      throw new RangeError('Difficulty must be an integer between 0 and 64.');
    }

    const target = Array(difficulty + 1).join('0');
    this.hash = this.getHash();

    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.getHash();
    }

    return this.hash;
  }
}

class Blockchain {
  constructor() {
    // The genesis block is the trusted starting point and is not mined.
    this.chain = [new Block(Date.now().toString())];
    this.difficulty = 1;
  }

  getLastBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(block) {
    if (!(block instanceof Block)) {
      throw new TypeError('Only Block instances can be added to the chain.');
    }

    block.prevHash = this.getLastBlock().hash;
    block.mine(this.difficulty);
    this.chain.push(block);
    return block;
  }

  isValid() {
    if (
      !Array.isArray(this.chain) ||
      this.chain.length === 0 ||
      !hasValidDifficulty(this.difficulty)
    ) {
      return false;
    }

    const genesisBlock = this.chain[0];
    if (
      !genesisBlock ||
      genesisBlock.prevHash !== '' ||
      !Number.isSafeInteger(genesisBlock.nonce) ||
      genesisBlock.nonce < 0 ||
      genesisBlock.hash !== genesisBlock.getHash()
    ) {
      return false;
    }

    const target = Array(this.difficulty + 1).join('0');

    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (
        !currentBlock ||
        !Number.isSafeInteger(currentBlock.nonce) ||
        currentBlock.nonce < 0 ||
        currentBlock.prevHash !== previousBlock.hash ||
        currentBlock.hash !== currentBlock.getHash() ||
        currentBlock.hash.substring(0, this.difficulty) !== target
      ) {
        return false;
      }
    }

    return true;
  }
}

module.exports = {
  Block,
  Blockchain,
};
