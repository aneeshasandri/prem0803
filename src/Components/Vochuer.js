import React, { useState } from "react";
// import {
//   Grid,
//   Button,
//   Table,
//   TableBody,
//   td,
//   TableContainer,
//   TableHead,
//   tr,
//   Paper
// } from "@material-ui/core";
import Select from "react-select";
// import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
// import { withStyles, makeStyles } from "@material-ui/core/styles";
// import DeleteIcon from "@material-ui/icons/Delete";
import { Button, Table } from "react-bootstrap";

// const Styledtr = withStyles((theme) => ({
//   root: {
//     "&:nth-of-type(odd)": {
//       backgroundColor: theme.palette.action.hover
//     }
//   }
// }))(tr);

// const useStyles = makeStyles((theme) => ({
//   paper: {
//     display: "flex",
//     flexDirection: "column",
//     padding: "30px 40px",
//     marginTop: "50px",
//     marginLeft: "20px",
//     marginRight: "20px"
//   },

//   heading: {
//     paddingLeft: "10px"
//   },

//   label: {
//     lineHeight: "2",
//     fontSize: "14px"
//   },
//   input: {
//     height: "10px"
//   },
//   table: {
//     minWidth: 700
//   }
// }));

const options = [
  { value: 1, label: 1 },
  { value: 2, label: 2 },
  { value: 3, label: 3 }
];

export default function Voucher() {
  // const classes = useStyles();

  const [roomInputs, setRoomInputs] = useState([
    { boardBasic: "", roomType: "" }
  ]);

  // room handle input change
  const handleRoomChange = (option, index, name) => {
    const value = option.value;
    //alert(`handleRoomChange: [${index}][${name}] ${value}`);
    const list = [...roomInputs];
    list[index][name] = value;
    setRoomInputs(list);
  };

  //room handle click event of the Remove button
  const handleRemoveClickRoom = (index) => {
    const list = [...roomInputs];
    list.splice(index, 1);
    setRoomInputs(list);
  };

  //room handle click event of the Add button
  const handleAddClickRoom = () => {
    setRoomInputs([...roomInputs, { boardBasic: "", roomType: "" }]);
  };

  const onsubmit = (event) => {
    event.preventDefault();
    let disp = '';
    for(let di=0; di<roomInputs.length; di++) {
      disp += ` {${roomInputs[di].boardBasic} - ${roomInputs[di].roomType}}`;
    }

    alert('room inputs: ' + disp);
  };

  return (
    <>
      {/* <Paper variant="outlined" square className={classes.paper}> */}
        <h4>Client and Room Details</h4>
        <form>
              <Table  aria-label="customized table">
                <th>
                  <tr>
                    <td>#</td>
                    <td align="left">Board Baisc</td>
                    <td align="left">Room Type</td>
                  </tr>
                </th>
                <tbody>
                  {roomInputs.map((x, i) => (
                    // <Styledtr key={i}>
                    <>
                      <td component="th" scope="row">
                        {i + 1}
                      </td>
                      <td align="left">
                        <Select
                          name="boardBasic"
                          placeHolder="Board"
                          value={options.value}
                          onChange={option => handleRoomChange(option, i, "boardBasic")}
                          options={options}
                          styles={{
                            menu: (provided) => ({ ...provided, zIndex: 9999 })
                          }}
                        />
                      </td>
                      <td align="left">
                        <Select
                          name="roomType"
                          placeHolder="Board"
                          value={options.value}
                          onChange={option => handleRoomChange(option, i, "roomType")}
                          options={options}
                          styles={{
                            menu: (provided) => ({ ...provided, zIndex: 9999 })
                          }}
                        />
                      </td>

                      <td align="left">
                        
                        {roomInputs.length - 1 === i && (
                          <></>
                        )}
                      </td>
                      </>
                    // </Styledtr>
                  ))}
                  
                </tbody>
              </Table>
          <div style={{ margin: "0 auto" }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              onClick={onsubmit}
            >
              Submit
            </Button>
          </div>
        </form>
      {/* </Paper> */}
    </>
  );
}
