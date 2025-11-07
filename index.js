const {
  Client,
  PrivateKey,
  AccountCreateTransaction,
  AccountBalanceQuery,
  Hbar,
  TransferTransaction,
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  TokenAssociateTransaction,
} = require("@hashgraph/sdk");
require("dotenv").config();

async function environmentSetup() {
  // Grab your Hedera testnet account ID and private key from your .env file
  const myAccountId = process.env.MY_ACCOUNT_ID;
  const myPrivateKey = process.env.MY_PRIVATE_KEY;

  if (!myAccountId || !myPrivateKey) {
    throw new Error("Environment variables MY_ACCOUNT_ID and MY_PRIVATE_KEY must be present");
  }

  // Create Hedera testnet client
  const client = Client.forTestnet().setOperator(myAccountId, myPrivateKey);

  client.setDefaultMaxTransactionFee(new Hbar(100));
  client.setMaxQueryPayment(new Hbar(50));

  // Create a new account
  const newAccountPrivateKey = PrivateKey.generateED25519();
  const newAccountPublicKey = newAccountPrivateKey.publicKey;

  const newAccount = await new AccountCreateTransaction()
    .setKey(newAccountPublicKey)
    .setInitialBalance(Hbar.fromTinybars(1000))
    .execute(client);

  const getReceipt = await newAccount.getReceipt(client);
  const newAccountId = getReceipt.accountId;
  console.log("✅ The new account ID is:", newAccountId.toString());

  // Check balance of new account
//   const accountBalance = await new AccountBalanceQuery()
//     .setAccountId(newAccountId)
//     .execute(client);

//   console.log("💰 The new account balance is:", accountBalance.hbars.toTinybars(), "tinybars.");

  // Generate supply key
  const supplyKey = PrivateKey.generate();

  // CREATE FUNGIBLE TOKEN
  const tokenCreateTx = await new TokenCreateTransaction()
    .setTokenName("Hedera Tutorial Token")
    .setTokenSymbol("HTT")
    .setTokenType(TokenType.FUNGIBLE_COMMON)
    .setDecimals(2)
    .setInitialSupply(10000)
    .setTreasuryAccountId(myAccountId)
    .setSupplyType(TokenSupplyType.INFINITE)
    .setSupplyKey(supplyKey)
    .freezeWith(client)
    .sign(PrivateKey.fromString(myPrivateKey));

  const tokenCreateSubmit = await tokenCreateTx.execute(client);
  const tokenCreateRx = await tokenCreateSubmit.getReceipt(client);
  const tokenId = tokenCreateRx.tokenId;

  console.log("🌟 Created token with ID:", tokenId.toString());

  // ASSOCIATE TOKEN TO NEW ACCOUNT
  const associateTx = await new TokenAssociateTransaction()
    .setAccountId(newAccountId)
    .setTokenIds([tokenId])
    .freezeWith(client)
    .sign(newAccountPrivateKey);

  const associateSubmit = await associateTx.execute(client);
  const associateReceipt = await associateSubmit.getReceipt(client);
  console.log("🔗 Association status:", associateReceipt.status.toString());

  // BALANCE CHECK BEFORE TRANSFER
    var balanceCheckTx = await new AccountBalanceQuery()
            .setAccountId(myAccountId)
            .execute(client);
    console.log(
            "- Treasury balance: " + balanceCheckTx.tokens.get(tokenId) +
                    " units of token ID " + tokenId);

    var balanceCheckTx = await new AccountBalanceQuery()
            .setAccountId(newAccountId)
            .execute(client);
    console.log(
            "- new's balance: " + balanceCheckTx.tokens.get(tokenId) +
                    " units of token ID " + tokenId + "\n");
                    
  // TRANSFER TOKEN
  const transferTx = await new TransferTransaction()
    .addTokenTransfer(tokenId, myAccountId, -10)
    .addTokenTransfer(tokenId, newAccountId, 10)
    .freezeWith(client)
    .sign(PrivateKey.fromString(myPrivateKey));

  const transferSubmit = await transferTx.execute(client);
  const transferReceipt = await transferSubmit.getReceipt(client);
  console.log("💸 token Transfer status:", transferReceipt.status.toString());

    // BALANCE CHECK BEFORE TRANSFER
    var balanceCheckTx = await new AccountBalanceQuery()
            .setAccountId(myAccountId)
            .execute(client);
    console.log(
            "- Treasury balance: " + balanceCheckTx.tokens.get(tokenId) +
                    " units of token ID " + tokenId);

    var balanceCheckTx = await new AccountBalanceQuery()
            .setAccountId(newAccountId)
            .execute(client);
    console.log(
            "- new's balance: " + balanceCheckTx.tokens.get(tokenId) +
                    " units of token ID " + tokenId + "\n");
}

environmentSetup().catch((err) => {
  console.error("❌ Error:", err);
});
