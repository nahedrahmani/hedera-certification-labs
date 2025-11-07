const { Client,PrivateKey, AccountCreateTransaction, AccountBalanceQuery, Hbar, TransferTransaction , AccountId } = require("@hashgraph/sdk") ;
require('dotenv').config();

async function environmentSetup() {
    //Grab your Hedera testnet account ID and private key from your .env file
    const myAccountId = process.env.MY_ACCOUNT_ID;
    const myPrivateKey = process.env.MY_PRIVATE_KEY;

    // if we weren't able to grab it, we should throw a new error
    if (!myAccountId || !myPrivateKey) {
        throw new Error ("Environment variables MY_ACCOUNT_ID and MY_PRIVATE_KEY must be present");
    
    }

    //Create your local client
     const node = {"127.0.0.1:50211": new AccountId(3)};
     const client = Client.forNetwork(node).setMirrorNetwork("127.0.0.1:5600");
     client.setOperator(AccountId.fromString("0.0.2"),PrivateKey.fromString("302e020100300506032b65700422042091132178e72057a1d7528025956fe39b0b847f200ab59b2fdd367017f3087137"));

    const newAccount = await new AccountCreateTransaction()
        .setKey(PrivateKey.fromString("3030020100300706052b8104000a042204203947557e55575207e10cf62a31d254d8706328611e38ee3169482bbc81fd09ca"))
        .setInitialBalance(new Hbar(1))
        .execute(client);

    // Get the new account ID
    const receipt = await newAccount.getReceipt(client);
    const newAccountId = receipt.accountId;
    console.log(newAccountId);

}
environmentSetup();

