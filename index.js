const fs = require('fs');
const http = require('http');
const { URL } = require('url');
const slugify = require('slugify');

//SERVER
const replaceTemplate = (temp, product) => {
  let output = temp.replace(/{%PRODUCTNAME%}/g, product.productName);
  output = output.replace(/{%IMAGE%}/g, product.image);
  output = output.replace(/{%PRICE%}/g, product.price);
  output = output.replace(/{%LOCATION%}/g, product.from);
  output = output.replace(/{%NUTRIENTS%}/g, product.nutrients);
  output = output.replace(/{%QUANTITY%}/g, product.quantity);
  output = output.replace(/{%DESCRIPTION%}/g, product.description);
  output = output.replace(/{%ID%}/g, product.id);
  if (!product.organic)
    output = output.replace(/{%NOT_ORGANIC%}/g, 'not-organic');
  return output;
};

const apiData = fs.readFileSync(`${__dirname}/dev-data/data.json`, 'utf-8');
const mainPage = fs.readFileSync(
  `${__dirname}/templates/overview.html`,
  'utf-8',
);
const cardPage = fs.readFileSync(`${__dirname}/templates/card.html`, 'utf-8');
const productPage = fs.readFileSync(
  `${__dirname}/templates/product.html`,
  'utf-8',
);
const productData = JSON.parse(apiData);

// const slugs = productData.map( el => slugify(el.productName, {lower:true}));
const newProductData = productData.map((el) => ({
  ...el,
  slug: slugify(el.productName, { lower: true }),
}));
const server = http.createServer((req, res) => {
  const myURL = new URL(`http://localhost:3333${req.url}`);
  const { searchParams, pathname: pathName } = myURL;

  //Overview Route
  if (pathName === '/overview' || pathName === '/') {
    res.writeHead(200, { 'Content-type': 'text/html' });

    const cardsHTML = newProductData
      .map((el) => replaceTemplate(cardPage, el))
      .join('');
    const overviewOutput = mainPage.replace('{%CARD%}', cardsHTML);

    res.end(overviewOutput);

    //Product Route
  } else if (pathName === '/product') {
    res.writeHead(200, { 'content-type': 'text/html' });

    const productID = newProductData.find(
      (el) => el.id == searchParams.get('id'),
    );
    const productOutput = replaceTemplate(productPage, productID);
    res.end(productOutput);

    //Not Found Page
  } else {
    res.writeHead(404, {
      'Content-type': 'text/html',
      'my-own-header': 'hello world',
    });
    res.end('<h1>Page not found</h1>');
  }
});

server.listen(3333, () => {
  console.log('Server open on port 3333!');
});
