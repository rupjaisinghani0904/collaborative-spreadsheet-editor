## Installation and Getting Started

1. Our project uses Redis as a database, we both worked on Macs so we recommend using a Mac as well if possible but if not installation instructions for Windows can be found [here](https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/install-redis-on-windows/). To install Redis on Mac using Homebrew:

   - in terminal, run `brew install redis`
   - run `redis-server` in terminal to start a Redis instance

2. Open another terminal window, and navigate to our backend folder `cd Team709-Project/implementation/backend` and run `npm install` to install the backend dependencies. You can then run `npm start` to start up the backend server, at this point you should see some console messages stating that the server has started and has connected to Redis.

3. Open another terminal window, and navigate to our frontend folder `cd Team709-Project/implementation/frontend` and run `npm install` to install the frontend dependencies.You can then run `npm start` to start up the React frontend, at this point a browser window should open at `localhost:3000` and prompt you to login or register an account.

4. Once you have registered an account, you will be brought to the spreadsheet editor page with an untitled spreadsheet displayed. You can modify the size of the spreadsheet using the + and - buttons under ROWS and COLS and use the dropdown boxes to select where you would like to add or remove cells. Text, numbers, and formulas can be added to cells, text must be surrounded by double quotes. New spreadsheets can be saved by entering a name in the input below the spreadsheet selection dropdown box and clicking "save as". Saved spreadsheets can be accessed using the dropdown selection box and changes can be saved by clicking "save".

## System Architecture

![system diagram](../presentation/UML_Diagram.drawio.png)

Our overall system architecture consists of 5 main elements: A WebSocket server, an HTTP authentication service, a Redis database, a React frontend, and our Editor class.

### Editor class

The Editor class serves as the core manager in our spreadsheet web application. This class is implemented as a singleton, ensuring that a single instance globally maintains a consistent state across the system. It maintains two key attributes: A Map<string, Spreadsheet> that stores all spreadsheets in the system. A Map<UserProfile, string> that tracks users currently connected to the system and the spreadsheets they are working on. By centralizing these mappings, the Editor class ensures efficient management of system-wide state, allowing for real-time collaborative editing.

### Authentication Service

Our authentication service is an Express API which has two endpoints, `/register` and `/login`. `/register` receives a username and password, stores the username alongside the hashed password in Redis, and generates a JWT which is returned in the response. `/login` also receives a username and password, searches Redis for the username and checks that the hashed passwords match, and generates a JWT which is returned in the response.

### WebSocket Server

We used the ws library to create a WebSocket server around our Express Authentication API. Our WebSocket server is accessible at the `/ws` endpoint and must have a JWT returned from the Authentication API as the `token` parameter so we can match WebSocket connections with users. We use 7 different message types: WELCOME, SHEET, ADJUST, UPDATE, SAVE, IDS, CELL_SELECTION. Each message contains a user, method, and timestamp, as well as some method specific parameters.

#### WELCOME

`sheetIds: string[]`

This message is sent when a user first connects to the server, it contains a list of all sheetIds retrieved from Redis. When the frontend receives this message it stores the users username in browser storage and updates the sheet selection drop down with the list of sheetIds.

#### SHEET

`sheetId: string`

This message is sent by the frontend when a user selects a different spreadsheet. It contains a sheetId, when the server receives this message it fetches the JSON version of that sheetId from the editor and responds to the frontend with a SHEET message containing that spreadsheet.

#### ADJUST

`sheetId: string, index: number, adjustment: enum, axis: enum`

This message is sent by the frontend when a user adds or removes a row or column from their spreadsheet. It contains an index, where they are adding or removing, an adjustment enum, whether they are adding or removing, and an axis enum, whether they are changing the rows or columns. When the server receives this message, it modifies the spreadsheet and responds with a SHEET message containing the JSON version of the updated spreadsheet.

#### UPDATE

`sheetId: string, cell: [number, number], data: string`

This message is sent by the frontend when a user edits the data in a cell in their spreadsheet. It contains the coordinates of the cell as a tuple and the new data in the cell. When the server receives this message, it modifies the cell and responds with a SHEET message containing the JSON version of the updated spreadsheet.

#### SAVE

`sheetId: string, newId: string`

This message is sent by the frontend when a user saves an existing spreadsheet or saves as a new spreadsheet. It contains the sheetId of the spreadsheet they are viewing and the name they would like to save their changes under. When the server receives this message it updates its mapping of sheetIds to spreadsheets and writes saved changes to Redis. The server responds with an IDS message with the updated list of sheetIds.

#### IDS

`sheetIds: string[]`

This message is sent by the backend a spreadsheet has been saved, it contains a list of all sheetIds retrieved from the Editor/Redis. When the frontend receives this message it updates the sheet selection drop down with the list of sheetIds.

#### CELL_SELECTION

`sheetId: string, cell: [number, number]`

This message is sent by the frontend when a user selects a cell, it contains the cells coordinates as a tuple. When the server receives this message it broadcasts CELL_SELECTION messages to all the clients currently viewing that spreadsheet. When the frontend receives this message it displays the users name under "Collaborators", and outlines and locks the cell they have selected.

### React Frontend

On our React frontend we have a class called WebSocketService which connects our clients to the backend WebSocket server, handles incoming messages from the server, and sends messages back to the server to retrieve information about the state of the Editor and each spreadsheet. We have 3 pages, the login page, registration page, and editor page where users can view and edit spreadsheets. The editor page uses a React Context to interact with the WebSocketService, updating state when receiving messages using callback functions, and calling functions to send messages when the user interacts with different components.

### Redis Database

We use a Redis key-value store as our database. We store sets of usernames and sheetIds as strings. We also have mappings of usernames to stringified JSON objects containing the users username and hashed password. We have another mapping of sheetIds to stringified JSON objects containing the just the coordinates, data, and display values for each cell in the spreadsheet.

## Managing Dependencies

Each cell in our spreadsheet system has two key attributes to manage relationships with other cells: dependencies and references. These attributes ensure that formulas and calculations are accurately maintained and updated. The dependencies attribute tracks the cells that dependent of the current cell. Whenever a valid cell is referenced, A1 = REF(A2), A1 gets added to cell A2's dependencies. This is the opposite for the references attribute. Whenever a cell is modified, we notify every element in the cells dependencies attribute. These attributes are also crucial to the evaluation of circular dependencies, as we can iterate through dependencies by performing DFS using a stack to identify any cycles. If creating a reference creates a cycle we reject that reference and throw and error.

## Design Evolution

In our phase B plan we had planned to add a feature allowing users to create charts. Since our third group member dropped the class we did not end up implementing this feature and decided to instead focus on making our spreadsheet collaborative. When researching system designs for a collaborative document editor we found a lot of examples which used a relational database to store files and a time series database to keep track of edit history. We used Redis to manage our user profiles for authentication, which we implemented first when creating our APIs. So to simplify things we used Redis to store our saved spreadsheets as well. Many of the examples we looked at also used a message queue and operational transformation to handle conflicting edits. To simplify editing conflicts we instead lock cells selected by collaborators so if one user is editing a cell, no other users can. In our phase B UML diagram, we had invisioned the Editor class to act as a service class with matching function names from our Spreadsheet class. The Editor class still acted as a service layer but the functions matched message methods from our WebSocket API. Additionally, the Editor acts as a service layer between our API and Redis, handling the writing and reading of spreadsheet data from our Redis service functions.

## Reflection

The two design patterns we used in our project were singleton and observer. Singleton was useful for our Editor class since it worked as a service layer between our server, having only one instance was useful for accessing its functions and data in the WebSocketServer callback functions since they are standalone functions outside of a class where we would normally have accessed the Editor as a field. The observer pattern was useful for tracking cell references and dependencies. Keeping track of these links between cells made it easy to notify other cells of changes in referenced data, relative addressing changes, and also helped with catching circular references. Visitor and singleton were also used by Chevrotain, the parsing library we used for formulas, but we did not implement the patterns ourselves.

In our development process since we only had two group members and wanted to implement collaborative editing, we tried to get a very basic version of the core functionality first. We worked quickly on this and were not too worried about bugs at this point since our goal was just to move on to the server components as early as possible. We next implemented the authentication components, which included an Express API, a basic WebSocket server which just echoed messages, and service functions which interacted with Redis to verify passwords and tokens. After testing the authentication API using postman, we moved on to implementing our frontend and made it possible to login and send and receive echo messages over WebSocket. We then started to add our spreadsheet components and added the necessary methods to our WebSocket API for each component. As we added these and were able to more easily user test our spreadsheet, we added more edge cases to our test suite and modifed our spreadsheet code to fix any bugs.

The major benefit of only being a team of two was with version control. We usually just had two branches at a time and were able to work on very isolated parts of the project. Of our 12 pull requests prior to our demo, only one had merge conflicts. Code reviews only required one reviewer and any issues could be discussed one-on-one.
