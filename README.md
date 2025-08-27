## Reflection

Be useful to have the setup for the middleware checking JWTs even if it's not required for this lab.  Maybe in Lesson 3.  Got to make time to read ahead.  Lessons are a bit piecemeal, but then I suppose that's true for most documentation - certainly MDN's documentation is far better than Mongoose's, while Bootstrap and Tailwind are awful.

So return res.json serves two functions, to halt execution with return, and in so doing invokes res.json, sending a response back to the server.  I suppose it's the convention but it's odd for me to have a return without a receiver.  Still, I suppose returning undefined (by returning nothing), null, or an explanatory String could also be confusing.  Hm.  return 'Return to break execution flow only', repeated a few dozen times, increasing file size after minification . . .

## Notes

Setup with creating directory, npm init-y, then npm i express dotenv . . . etc.  Set up .gitignore, added node_modules/ and .env, then .git init.

'... etc' - whatever's in package.json dependencies.